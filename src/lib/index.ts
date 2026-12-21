import App from "#/main"
import Gdk from "gi://Gdk?version=4.0"
import Gio from "gi://Gio?version=2.0"
import GLib from "gi://GLib?version=2.0"
import Gtk from "gi://Gtk?version=4.0"
import fuzzysort from "fuzzysort"

function getTheme() {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return Gtk.IconTheme.get_for_display(Gdk.Display.get_default()!)
}

function isDir(...path: string[]) {
  return GLib.file_test(GLib.build_filenamev(path), GLib.FileTest.IS_DIR)
}

function isFile(...path: string[]) {
  return GLib.file_test(
    GLib.build_filenamev(path),
    GLib.FileTest.IS_REGULAR | GLib.FileTest.IS_SYMLINK,
  )
}

export function getThemeNames() {
  return (
    getTheme()
      .get_search_path()
      ?.flatMap((path) => {
        if (!isDir(path)) {
          return []
        }

        const dir = GLib.Dir.open(path, 0)
        const names: string[] = []

        let name: string
        while ((name = dir.read_name()) !== null) {
          if (isDir(path, name) && isFile(path, name, "index.theme")) names.push(name)
        }

        dir.close()
        return names
      })
      .filter((name) => name !== "hicolor" && name !== "default")
      .reduce((acc, name) => (acc.includes(name) ? acc : [name, ...acc]), [] as string[])
      .sort() || []
  )
}

export function iconList(search?: string): Gio.ListModel<Gtk.StringObject> {
  const symbolic = App.settings.colored()

  const names = getTheme().iconNames.filter((name) => {
    if (symbolic === "symbolic-only") return name.endsWith("-symbolic")
    if (symbolic === "colored-only") return !name.endsWith("-symbolic")
    return true
  })

  const matches = search
    ? fuzzysort.go(search, names, { threshold: 0, limit: Infinity }).map((r) => r.target)
    : names.sort()

  const items = matches.map((s) => Gtk.StringObject.new(s))

  const list = Gio.ListStore.new(Gtk.StringObject)
  for (const item of items) {
    list.append(item)
  }

  return list
}

export function getIconFile(iconName: string, size = 48) {
  const paintable = getTheme().lookup_icon(
    iconName,
    null,
    size,
    App.window.get_scale_factor(),
    Gtk.TextDirection.NONE,
    Gtk.IconLookupFlags.NONE,
  )

  return paintable.get_file()
}

export async function copyIconFile(iconName: string): Promise<boolean> {
  const t = App.gettext
  const file = getIconFile(iconName)
  if (!file) throw Error(t("File does not exist"))

  const dialog = new Gtk.FileDialog({
    title: t("Save Icon"),
    initialName: file.get_basename(),
  })

  try {
    const target = await new Promise<Gio.File>((resolve, reject) => {
      dialog.save(App.window, null, (_, result) => {
        try {
          resolve(dialog.save_finish(result))
        } catch (error) {
          reject(error)
        }
      })
    })

    return await new Promise<boolean>((resolve, reject) => {
      file.copy_async(
        target,
        Gio.FileCopyFlags.BACKUP |
          Gio.FileCopyFlags.OVERWRITE |
          Gio.FileCopyFlags.ALL_METADATA |
          Gio.FileCopyFlags.TARGET_DEFAULT_PERMS,
        GLib.PRIORITY_DEFAULT,
        null,
        null,
        (_, res) => {
          try {
            resolve(file.copy_finish(res))
          } catch (error) {
            reject(error)
          }
        },
      )
    })
  } catch (err) {
    if (
      err instanceof GLib.Error &&
      err.matches(Gtk.DialogError, Gtk.DialogError.DISMISSED)
    ) {
      return false
    }
    throw err
  }
}

export function copyToClipboard(text: string) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const cb = Gdk.Display.get_default()!.get_clipboard()!
  cb.set_content(
    Gdk.ContentProvider.new_for_bytes("text/plain", new TextEncoder().encode(text)),
  )
}
