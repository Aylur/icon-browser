import pkg from "../../package.json"
import App from "#/main"
import Adw from "gi://Adw?version=1"
import Gtk from "gi://Gtk?version=4.0"
import PreferencesPage from "./Preferences"
import WindowContent from "./WindowContent"

export default function View() {
  const t = App.gettext

  return (
    <>
      <Adw.ApplicationWindow
        ref={(ref) => (App.window = ref)}
        visible={App.isDev}
        class={[App.isDev && "devel"]}
        application={App.instance}
        defaultWidth={600}
        defaultHeight={500}
        widthRequest={360}
        heightRequest={360}
        title={t("Icon Browser")}
      >
        <WindowContent />
      </Adw.ApplicationWindow>

      <Adw.PreferencesDialog
        contentWidth={500}
        ref={(ref) => (App.preferences = ref)}
        title={t("Browser Preferences")}
      >
        <PreferencesPage />
      </Adw.PreferencesDialog>

      <Adw.AboutDialog
        ref={(ref) => (App.about = ref)}
        applicationName={t("Icon Browser")}
        applicationIcon="application-x-executable"
        developerName="Kristóf Demeter"
        issueUrl={pkg.bugs.url}
        version={pkg.version}
        licenseType={Gtk.License.MIT_X11}
      />
    </>
  )
}
