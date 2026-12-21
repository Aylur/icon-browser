import App from "#/main"
import { createListItemFactory } from "@gnim-js/gtk4/listItemFactory"
import Gdk from "gi://Gdk?version=4.0"
import Gio from "gi://Gio?version=2.0"
import Gtk from "gi://Gtk?version=4.0"
import { Accessor, bind, computed } from "gnim"

export default function IconGrid(props: {
  model: Accessor<Gio.ListModel<Gtk.StringObject>>
  onActivated: (icon: string) => void
  onSelected: (icon: string) => void
}) {
  const { iconSize, setIconSize } = App.settings

  const hadjustment = new Gtk.Adjustment()
  const width = bind(hadjustment, "page-size")

  const maxColumns = computed(() => {
    const cell = Math.max(50, iconSize()) + 16 // image margin from style.css
    return Math.max(1, Math.ceil(width() / cell))
  })

  return (
    <Gtk.ScrolledWindow
      vexpand
      hadjustment={hadjustment}
      hscrollbarPolicy={Gtk.PolicyType.NEVER}
      vscrollbarPolicy={Gtk.PolicyType.AUTOMATIC}
    >
      <Gtk.GridView
        class="icon-grid"
        model=<Gtk.SingleSelection
          model={props.model}
          autoselect
          onSelectionChanged={(self) => {
            if (self.selectedItem instanceof Gtk.StringObject) {
              props.onSelected(self.selectedItem.string)
            }
          }}
        />
        maxColumns={maxColumns}
        singleClickActivate
        onActivate={(self) => {
          const model = self.model as Gtk.SingleSelection
          if (model.selectedItem instanceof Gtk.StringObject) {
            props.onActivated(model.selectedItem.string)
          }
        }}
        factory={createListItemFactory<Gtk.StringObject>((item) => (
          <Gtk.Image
            widthRequest={50}
            heightRequest={50}
            pixelSize={iconSize}
            iconName={computed(() => item()?.get_item()?.get_string() ?? null)}
          />
        ))}
      >
        <Gtk.EventControllerScroll
          flags={Gtk.EventControllerScrollFlags.VERTICAL}
          onScroll={(self, _dx, dy) => {
            if (!(self.get_current_event_state() & Gdk.ModifierType.CONTROL_MASK)) {
              return false
            }
            const size = iconSize.peek() - Math.sign(dy) * 4
            setIconSize(Math.min(128, Math.max(32, size)))
            return true
          }}
        />
      </Gtk.GridView>
    </Gtk.ScrolledWindow>
  )
}
