sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/base/i18n/ResourceBundle"
], (BaseController, JSONModel, MessageToast, ResourceBundle) => {
  "use strict";

  return BaseController.extend("yclfcargametacompromisso.controller.App", {
    _getText(sKey, aArgs) {
      const oResourceBundle = this._getResourceBundle();

      return oResourceBundle.getText(sKey, aArgs);
    },

    _getResourceBundle() {
      const oI18nModel = this.getOwnerComponent().getModel("i18n");
      const vResourceBundle = oI18nModel && oI18nModel.getResourceBundle();

      if (vResourceBundle && typeof vResourceBundle.getText === "function") {
        return vResourceBundle;
      }

      if (!this._oResourceBundle) {
        this._oResourceBundle = ResourceBundle.create({
          url: sap.ui.require.toUrl("yclfcargametacompromisso/i18n/i18n.properties"),
          async: false
        });
      }

      return this._oResourceBundle;
    },

    onInit() {
      const oModel = new JSONModel({
        selectedTab: "meta",
        meta: [],
        compromisso: [],
        compromissoDiario: [],
        compromissoMetaQtd: [],
        consultoriaHelp: []
      });

      this.getView().setModel(oModel);
      this._loadConsultoriaHelp();
      this._loadMetaData();
      this._loadCompromissoData();
    },

    _loadConsultoriaHelp() {
      const oModel = this.getView().getModel();
      const sPath = sap.ui.require.toUrl("yclfcargametacompromisso/model/consultoriaHelp.json");

      fetch(sPath)
        .then((oResponse) => {
          if (!oResponse.ok) {
            throw new Error(`HTTP error! status: ${oResponse.status}`);
          }

          return oResponse.json();
        })
        .then((oData) => {
          oModel.setProperty("/consultoriaHelp", oData.consultoriaHelp || []);
        })
        .catch((oError) => {
          MessageToast.show(this._getText("consultoriaHelpLoadError", [oError.message]));
        });
    },

    _loadMetaData() {
      const oModel = this.getView().getModel();
      const sPath = sap.ui.require.toUrl("yclfcargametacompromisso/model/metaModel.json");

      fetch(sPath)
        .then((oResponse) => {
          if (!oResponse.ok) {
            throw new Error(`HTTP error! status: ${oResponse.status}`);
          }

          return oResponse.json();
        })
        .then((oData) => {
          if (oData && oData.meta) {
            oModel.setProperty("/meta", oData.meta.map(this._normalizeMeta, this));
          } else {
            MessageToast.show(this._getText("metaLoadInvalid"));
          }
        })
        .catch((oError) => {
          MessageToast.show(this._getText("metaLoadError", [oError.message]));
        });
    },

    _loadCompromissoData() {
      const oModel = this.getView().getModel();
      const sPath = sap.ui.require.toUrl("yclfcargametacompromisso/model/compromissoModel.json");

      fetch(sPath)
        .then((oResponse) => {
          if (!oResponse.ok) {
            throw new Error(`HTTP error! status: ${oResponse.status}`);
          }

          return oResponse.json();
        })
        .then((oData) => {
          if (oData && oData.compromisso) {
            const aCompromisso = oData.compromisso.map(this._normalizeCompromisso, this);

            oModel.setProperty("/compromissoDiario", aCompromisso.map((oItem) => ({
              ...oItem,
              tipoCompromisso: "DIARIO"
            })));
            oModel.setProperty("/compromissoMetaQtd", aCompromisso.map((oItem) => ({
              ...oItem,
              tipoCompromisso: "META_QTD"
            })));
            oModel.setProperty("/compromisso", oModel.getProperty("/compromissoDiario"));
          } else {
            MessageToast.show(this._getText("compromissoLoadInvalid"));
          }
        })
        .catch((oError) => {
          MessageToast.show(this._getText("compromissoLoadError", [oError.message]));
        });
    },

    _getAtendimentoDescricao(sCodigo) {
      const mAtendimento = {
        I: this._getText("attendanceIntegral"),
        P: this._getText("attendancePartial")
      };

      return mAtendimento[String(sCodigo || "").toUpperCase()] || "";
    },

    _normalizeMeta(oMeta) {
      const sMes = this._normalizeMonth(oMeta.mes);
      const sAno = this._normalizeYear(oMeta.ano);
      const iMeta = Number(oMeta.meta ?? oMeta.budgetValue) || 0;

      return {
        ...oMeta,
        mes: sMes,
        ano: sAno,
        meta: iMeta,
        budgetValue: iMeta,
        kdgrp: oMeta.kdgrp || oMeta.codSegmento || "",
        dataReferencia: oMeta.dataReferencia || (sAno && sMes ? `${sAno}-${sMes}-01` : "")
      };
    },

    _normalizeMonth(vMonth) {
      const sDigits = String(vMonth || "").replace(/\D/g, "").slice(0, 2);
      const iMonth = Number(sDigits);

      if (!sDigits) {
        return "";
      }

      if (iMonth < 1) {
        return "01";
      }

      if (iMonth > 12) {
        return "12";
      }

      return String(iMonth).padStart(2, "0");
    },

    _normalizeYear(vYear) {
      return String(vYear || "").replace(/\D/g, "").slice(0, 4);
    },

    _normalizeCompromisso(oCompromisso, iIndex) {
      const sCodigo = String(oCompromisso.atendimentoCodigo || "").trim().toUpperCase();
      const sDescricao = this._getAtendimentoDescricao(sCodigo);
      const aCustomerGroups = ["01", "02", "03"];
      const aSalesOffices = ["100", "200", "300"];
      const aMaterialPriceGroups = ["A1", "B2", "C3"];

      return {
        ...oCompromisso,
        codConsultoria: oCompromisso.codConsultoria || "",
        consultoria: oCompromisso.consultoria || "",
        kdgrp: oCompromisso.kdgrp || aCustomerGroups[iIndex % aCustomerGroups.length],
        vkgrp: oCompromisso.vkgrp || aSalesOffices[iIndex % aSalesOffices.length],
        kondm: oCompromisso.kondm || aMaterialPriceGroups[iIndex % aMaterialPriceGroups.length],
        atendimentoCodigo: sDescricao ? sCodigo : "",
        atendimentoDescricao: sDescricao
      };
    },

    onRefresh() {
      MessageToast.show(this._getText("refreshingData"));
      this._loadConsultoriaHelp();
      this._loadMetaData();
      this._loadCompromissoData();
    },

    onSave() {
      const oPayload = this._buildPersistencePayload();

      this._persistData(oPayload)
        .then(() => {
          MessageToast.show(this._getText("saveSuccess"));
        })
        .catch((oError) => {
          MessageToast.show(this._getText("saveError", [oError.message]));
        });
    },

    onCancel() {
      this._loadMetaData();
      this._loadCompromissoData();
      MessageToast.show(this._getText("cancelSuccess"));
    },

    _buildPersistencePayload() {
      const oModel = this.getView().getModel();

      return {
        meta: oModel.getProperty("/meta") || [],
        compromissoDiario: oModel.getProperty("/compromissoDiario") || [],
        compromissoMetaQtd: oModel.getProperty("/compromissoMetaQtd") || []
      };
    },

    _persistData(oPayload) {
      return new Promise((resolve) => {
        this._lastPersistencePayload = oPayload;
        resolve();
      });
    }
  });
});
