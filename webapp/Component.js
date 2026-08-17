sap.ui.define([
    "sap/ui/core/UIComponent",
    "yclfcargametacompromisso/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("yclfcargametacompromisso.Component", {
        metadata: {
            manifest: "json"
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

        }
    });
});
