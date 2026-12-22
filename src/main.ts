import "./style.css"
import { render } from "@gnim-js/gtk4"
import Adw from "gi://Adw?version=1"
import Gio from "gi://Gio?version=2.0"
import GLib from "gi://GLib?version=2.0"
import { register } from "gnim/gobject"
import { createDomain } from "gnim/intl"
import { createSettings } from "gnim/schema"
import { programArgs, programInvocationName } from "system"
import { schema } from "./dev.aylur.icon-browser.gschema"
import View from "./View"

@register
export default class App extends Adw.Application {
  static instance: App
  static gettext = createDomain("dev.aylur.icon-browser")
  static settings = createSettings(schema)
  static isDev = !!GLib.getenv("GNIM_DEV")
  static window: Adw.ApplicationWindow
  static preferences: Adw.PreferencesDialog
  static about: Adw.AboutDialog

  override vfunc_constructed(): void {
    super.vfunc_constructed()
    this.setAction("about", this.showAbout)
    this.setAction("preferences", this.showSettings)
    this.set_accels_for_action("app.preferences", ["<Control>comma"])
  }

  private setAction(name: string, callback: () => void) {
    const action = new Gio.SimpleAction({ name })
    action.connect("activate", callback.bind(this))
    this.add_action(action)
  }

  private showSettings() {
    App.preferences.present(App.window)
  }

  private showAbout() {
    App.about.present(App.window)
  }

  override vfunc_activate(): void {
    App.window.present()
  }

  override vfunc_startup(this: App): void {
    super.vfunc_startup()
    const dispose = render(View)
    this.connect("shutdown", dispose)
  }
}

/* main */ {
  const { gettext: t } = App.gettext
  GLib.set_prgname("icon-browser")
  GLib.set_application_name(t("Icon Browser"))

  App.instance = new App({
    applicationId: "dev.aylur.icon-browser",
    flags: Gio.ApplicationFlags.DEFAULT_FLAGS,
  })

  App.instance.runAsync([programInvocationName, ...programArgs]).catch(logError)
}
