import { Symbolic } from "#/dev.aylur.icon-browser.gschema"
import App from "#/main"
import Adw from "gi://Adw?version=1"
import Gio from "gi://Gio?version=2.0"
import Gtk from "gi://Gtk?version=4.0"
import { appendChild, removeChild } from "gnim"

if (!(appendChild in Gio.Menu.prototype)) {
  Object.defineProperty(Gio.Menu.prototype, appendChild, {
    value(this: Gio.Menu, child: Gio.MenuItem) {
      this.append_item(child)
      return true
    },
  })

  Object.defineProperty(Gio.Menu.prototype, removeChild, {
    value() {
      return true
    },
  })
}

function item(label: string, action: string, icon: string) {
  const item = new Gio.MenuItem()
  item.set_icon(Gio.ThemedIcon.new(icon))
  item.set_label(label)
  item.set_detailed_action(action)
  return item
}

export default function HeaderBar(props: { onSearch(self: Gtk.SearchEntry): void }) {
  const t = App.gettext
  const { colored, setColored } = App.settings

  return (
    <Adw.HeaderBar slot="top" centeringPolicy={Adw.CenteringPolicy.LOOSE}>
      <Adw.ToggleGroup
        slot="start"
        class="flat"
        activeName={colored}
        onNotifyActiveName={({ activeName }) => setColored(activeName as Symbolic)}
      >
        <Adw.Toggle
          name="symbolic-only"
          iconName="circle-symbolic"
          tooltip={t("Symbolic only")}
        />
        <Adw.Toggle name="both" iconName="contrast-symbolic" tooltip={t("Both")} />
        <Adw.Toggle
          name="colored-only"
          iconName="color-symbolic"
          tooltip={t("Colored only")}
        />
      </Adw.ToggleGroup>
      <Adw.Clamp slot="title" tighteningThreshold={100} hexpand>
        <Gtk.SearchEntry
          keyCaptureWidget={App.window}
          searchDelay={200}
          placeholderText={t("Search for icons by name")}
          onSearchChanged={props.onSearch}
          onSearchStarted={(self) => self.grab_focus()}
        />
      </Adw.Clamp>
      <Gtk.MenuButton slot="end" iconName="open-menu-symbolic">
        <Gio.Menu>
          {item(t("Settings"), "app.preferences", "copy-symbolic")}
          {item(t("About"), "app.about", "copy-symbolic")}
        </Gio.Menu>
      </Gtk.MenuButton>
    </Adw.HeaderBar>
  )
}
