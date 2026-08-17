sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/m/MessageBox",
  "sap/m/MessageToast",
  "sap/m/SelectDialog",
  "sap/m/StandardListItem",
  "sap/ui/comp/smartvariants/PersonalizableInfo",
  "sap/base/i18n/ResourceBundle"
], (BaseController, JSONModel, Filter, FilterOperator, MessageBox, MessageToast, SelectDialog, StandardListItem, PersonalizableInfo, ResourceBundle) => {
  "use strict";

  return BaseController.extend("yclfcargametacompromisso.controller.MetaView", {
    _getText(sKey, aArgs) {
      return this._getResourceBundle().getText(sKey, aArgs);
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

    _callAppController(sMethodName) {
      const oRootControl = this.getOwnerComponent().getRootControl();
      const oAppController = oRootControl && oRootControl.getController();

      if (oAppController && typeof oAppController[sMethodName] === "function") {
        oAppController[sMethodName]();
      }
    },

    onSave() {
      this._callAppController("onSave");
    },

    onCancel() {
      this._callAppController("onCancel");
    },

    onInit() {
      const oModel = new JSONModel({
        totalValue: 0,
        metaCount: 0,
        filterDate: "",
        filterCustomerGroup: "",
        filterSalesOffice: "",
        filterMaterialPriceGroup: "",
        customerGroupHelp: [],
        salesOfficeHelp: [],
        materialPriceGroupHelp: []
      });

      this.getView().setModel(oModel, "metaView");
      this._initializeFilterBarVariant();
      this._bindLocalProperties();

      setTimeout(() => {
        this._syncValueHelps();
        this._updateTotal();
      }, 100);
    },

    _initializeFilterBarVariant() {
      const oFilterBar = this.byId("orcamentoFilterBar");
      const oSmartVariantManagement = this.byId("orcamentoSmartVariantManagement");

      if (!oFilterBar) {
        return;
      }

      oFilterBar.registerFetchData(() => {
        const oModel = this.getView().getModel("metaView");

        return {
          filterDate: oModel.getProperty("/filterDate"),
          filterCustomerGroup: oModel.getProperty("/filterCustomerGroup"),
          filterSalesOffice: oModel.getProperty("/filterSalesOffice"),
          filterMaterialPriceGroup: oModel.getProperty("/filterMaterialPriceGroup")
        };
      });

      oFilterBar.registerApplyData((oVariantContent) => {
        const oModel = this.getView().getModel("metaView");
        const oContent = oVariantContent || {};

        oModel.setProperty("/filterDate", oContent.filterDate || "");
        oModel.setProperty("/filterCustomerGroup", oContent.filterCustomerGroup || "");
        oModel.setProperty("/filterSalesOffice", oContent.filterSalesOffice || "");
        oModel.setProperty("/filterMaterialPriceGroup", oContent.filterMaterialPriceGroup || "");
        this.onFilterChange(true);
      });

      oFilterBar.registerGetFiltersWithValues(() => {
        const oModel = this.getView().getModel("metaView");
        const aFilterNames = [];

        if (oModel.getProperty("/filterDate")) {
          aFilterNames.push("DATA");
        }
        if (oModel.getProperty("/filterCustomerGroup")) {
          aFilterNames.push("KDGRP");
        }
        if (oModel.getProperty("/filterSalesOffice")) {
          aFilterNames.push("VKGRP");
        }
        if (oModel.getProperty("/filterMaterialPriceGroup")) {
          aFilterNames.push("KONDM");
        }

        return oFilterBar.getFilterGroupItems().filter((oItem) => aFilterNames.indexOf(oItem.getName()) > -1);
      });

      oFilterBar.addEventDelegate({
        onBeforeRendering: () => this._hideFilterBarInternalVariant(oFilterBar),
        onAfterRendering: () => this._hideFilterBarInternalVariant(oFilterBar)
      });
      this._registerSmartVariantManagement(oFilterBar, oSmartVariantManagement);
      oFilterBar.fireInitialise();
      this._hideFilterBarInternalVariant(oFilterBar);
      this._activateSmartVariantManagement(oSmartVariantManagement);
    },

    _hideFilterBarInternalVariant(oFilterBar) {
      const oVariantManagement = oFilterBar && oFilterBar.getVariantManagement && oFilterBar.getVariantManagement();

      if (oVariantManagement && oVariantManagement.setVisible) {
        oVariantManagement.setVisible(false);
      }
    },

    _registerSmartVariantManagement(oFilterBar, oSmartVariantManagement) {
      if (!oSmartVariantManagement || oSmartVariantManagement._yclfPersonalizableRegistered) {
        return;
      }

      if (oSmartVariantManagement.addPersonalizableControl) {
        oSmartVariantManagement.addPersonalizableControl(new PersonalizableInfo({
          type: "filterBar",
          keyName: "persistencyKey",
          control: oFilterBar
        }));
      }

      if (oSmartVariantManagement.initialise) {
        oSmartVariantManagement.initialise(() => {
          this._activateSmartVariantManagement(oSmartVariantManagement);
        }, oFilterBar);
      }

      oSmartVariantManagement._yclfPersonalizableRegistered = true;
    },

    _activateSmartVariantManagement(oSmartVariantManagement) {
      if (!oSmartVariantManagement) {
        return;
      }

      const sStandardText = this._getText("standardVariant");
      const sStandardVariantKey = "*standard*";

      if (oSmartVariantManagement.setStandardItemText) {
        oSmartVariantManagement.setStandardItemText(sStandardText);
      }

      if (oSmartVariantManagement.setDefaultVariantId) {
        oSmartVariantManagement.setDefaultVariantId(sStandardVariantKey);
      }

      if (oSmartVariantManagement.setCurrentVariantId) {
        oSmartVariantManagement.setCurrentVariantId(sStandardVariantKey);
      }

      if (!oSmartVariantManagement._yclfStandardTextDelegate) {
        oSmartVariantManagement._yclfStandardTextDelegate = true;
        oSmartVariantManagement.addEventDelegate({
          onAfterRendering: () => {
            if (oSmartVariantManagement.setStandardItemText) {
              oSmartVariantManagement.setStandardItemText(sStandardText);
            }
            if (oSmartVariantManagement.setCurrentVariantId) {
              oSmartVariantManagement.setCurrentVariantId(sStandardVariantKey);
            }
          }
        });
      }
    },

    _bindLocalProperties() {
      const oMainModel = this.getView().getModel();

      if (oMainModel) {
        oMainModel.attachPropertyChange((oEvent) => {
          if (["/meta", "/consultoriaHelp"].indexOf(oEvent.getPath()) > -1) {
            this._syncValueHelps();
            this._updateTotal();
          }
        });
      }
    },

    _syncValueHelps() {
      const aMeta = this.getView().getModel().getProperty("/meta") || [];
      const oViewModel = this.getView().getModel("metaView");
      const aSegmentos = this._mergeUniqueHelp(
        this._getCustomerGroupMockData(),
        this._buildUniqueHelp(aMeta, "codSegmento", "segmento")
      );
      const aConsultorias = this._mergeUniqueHelp(
        this._getSalesOfficeMockData(),
        this._buildUniqueHelp(aMeta, "codConsultoria", "consultoria")
      );
      const aGruposPrecoMaterial = this._mergeUniqueHelp(
        this._getMaterialPriceGroupMockData(),
        this._buildUniqueHelp(aMeta, "codFamilia", "familia")
      );

      oViewModel.setProperty("/customerGroupHelp", aSegmentos);
      oViewModel.setProperty("/salesOfficeHelp", aConsultorias);
      oViewModel.setProperty("/materialPriceGroupHelp", aGruposPrecoMaterial);
    },

    _buildUniqueHelp(aData, sKeyProperty, sTextProperty) {
      const mItems = new Map();

      aData.forEach((oItem) => {
        const sKey = String(oItem[sKeyProperty] || "").trim();
        const sText = String(oItem[sTextProperty] || "").trim();

        if (sKey && !mItems.has(sKey)) {
          mItems.set(sKey, { key: sKey, text: sText });
        }
      });

      return Array.from(mItems.values()).sort((a, b) => a.key.localeCompare(b.key));
    },

    _mergeUniqueHelp(...aHelpLists) {
      const mItems = new Map();

      aHelpLists.flat().forEach((oItem) => {
        const sKey = String(oItem && oItem.key || "").trim();

        if (sKey && !mItems.has(sKey)) {
          mItems.set(sKey, {
            key: sKey,
            text: String(oItem.text || "").trim()
          });
        }
      });

      return Array.from(mItems.values()).sort((a, b) => a.key.localeCompare(b.key));
    },

    _getCustomerGroupMockData() {
      return [
        { key: "01", text: "Forças Armadas" },
        { key: "02", text: "Segurança Pública" },
        { key: "03", text: "Venda Direta (Anexo)" },
        { key: "04", text: "Varejo/ Comércio" },
        { key: "05", text: "Esporte de Tiro" },
        { key: "06", text: "Segurança Privada" },
        { key: "07", text: "Indústria OEM" }
      ];
    },

    _getSalesOfficeMockData() {
      const aConsultoriaHelp = this.getView().getModel().getProperty("/consultoriaHelp") || [];

      if (aConsultoriaHelp.length > 0) {
        return aConsultoriaHelp;
      }

      return [
        { key: "0004", text: "BRAZILIAN ROD & GUN" },
        { key: "0006", text: "AMAFRAN REPRESENTACO" },
        { key: "0016", text: "BARTE COMERCIO E REP" },
        { key: "0021", text: "FC CONSULTORIA - ES" },
        { key: "0025", text: "FC CONSULTORIA - BA" },
        { key: "0040", text: "Televendas CBC" }
      ];
    },

    _getMaterialPriceGroupMockData() {
      return [
        { key: "05", text: "CARTUCHO CAÇA" },
        { key: "12", text: "CAPSULA TUPAN" },
        { key: "18", text: "CARABINA DE PRESSÃO" },
        { key: "28", text: "ARMAS TAURUS" },
        { key: "G6", text: "ARMAS CZ" }
      ];
    },

    _updateTotal() {
      const aMeta = this.getView().getModel().getProperty("/meta") || [];
      const iTotal = aMeta.reduce((iSum, oItem) => iSum + (Number(oItem.meta) || 0), 0);
      const oViewModel = this.getView().getModel("metaView");

      oViewModel.setProperty("/totalValue", iTotal);
      oViewModel.setProperty("/metaCount", aMeta.length);
    },

    formatRecordCount(aData) {
      return this._getText("recordCountLabel", [aData ? aData.length : 0]);
    },

    onCustomerGroupValueHelp() {
      this._openValueHelp({
        title: this._getText("customerGroupFilterLabel"),
        path: "/customerGroupHelp",
        property: "/filterCustomerGroup"
      });
    },

    onSalesOfficeValueHelp() {
      this._openValueHelp({
        title: this._getText("salesOfficeFilterLabel"),
        path: "/salesOfficeHelp",
        property: "/filterSalesOffice"
      });
    },

    onMaterialPriceGroupValueHelp() {
      this._openValueHelp({
        title: this._getText("materialPriceGroupFilterLabel"),
        path: "/materialPriceGroupHelp",
        property: "/filterMaterialPriceGroup"
      });
    },

    _openValueHelp(oConfig) {
      const oDialog = new SelectDialog({
        title: oConfig.title,
        items: {
          path: `metaView>${oConfig.path}`,
          template: new StandardListItem({
            title: "{metaView>key}",
            description: "{metaView>text}"
          })
        },
        search: (oEvent) => {
          const sValue = oEvent.getParameter("value");
          const oBinding = oEvent.getSource().getBinding("items");
          const aFilters = sValue ? [
            new Filter({
              filters: [
                new Filter("key", FilterOperator.Contains, sValue),
                new Filter("text", FilterOperator.Contains, sValue)
              ],
              and: false
            })
          ] : [];

          oBinding.filter(aFilters);
        },
        confirm: (oEvent) => {
          const oSelectedItem = oEvent.getParameter("selectedItem");

          if (!oSelectedItem) {
            return;
          }

          this.getView().getModel("metaView").setProperty(
            oConfig.property,
            oSelectedItem.getBindingContext("metaView").getProperty("key")
          );
          this.onFilterChange();
        },
        afterClose: () => {
          oDialog.destroy();
        }
      });

      this.getView().addDependent(oDialog);
      oDialog.open();
    },

    onFilterChange(bSkipVariantDirty) {
      const oModel = this.getView().getModel("metaView");
      const sDate = oModel.getProperty("/filterDate");
      const sCustomerGroup = oModel.getProperty("/filterCustomerGroup");
      const aFilters = [];

      if (sDate) {
        aFilters.push(new Filter({
          path: "dataReferencia",
          test: (sValue) => String(sValue || "") === `${sDate.substring(0, 7)}-01`
        }));
      }
      if (sCustomerGroup) {
        aFilters.push(new Filter({
          path: "codSegmento",
          test: (sValue) => sValue === sCustomerGroup
        }));
      }

      this._applyTableFilters(aFilters);

      if (bSkipVariantDirty !== true) {
        this._markFilterBarVariantModified();
      }
    },

    onClearFilters() {
      const oModel = this.getView().getModel("metaView");

      oModel.setProperty("/filterDate", "");
      oModel.setProperty("/filterCustomerGroup", "");
      oModel.setProperty("/filterSalesOffice", "");
      oModel.setProperty("/filterMaterialPriceGroup", "");
      this._applyTableFilters([]);
      this._markFilterBarVariantModified();
    },

    _markFilterBarVariantModified() {
      const oVariantManagement = this.byId("orcamentoSmartVariantManagement");

      if (oVariantManagement && oVariantManagement.currentVariantSetModified) {
        oVariantManagement.currentVariantSetModified(true);
      }
    },

    _applyTableFilters(aFilters) {
      const oTable = this.byId("metaTable");
      const oBinding = oTable && oTable.getBinding("items");

      if (oBinding) {
        oBinding.filter(aFilters);
        this.getView().getModel("metaView").setProperty("/metaCount", oBinding.getLength());
      }
    },

    onListReportTabSelect(oEvent) {
      this.getView().getModel().setProperty("/selectedTab", oEvent.getParameter("key"));
    },

    onExportClick() {
      const aMeta = this.getView().getModel().getProperty("/meta") || [];

      if (aMeta.length === 0) {
        MessageToast.show(this._getText("noMetaToExport"));
        return;
      }

      let sCsv = this._getText("metaCsvHeader") + "\n";

      aMeta.forEach((oItem) => {
        sCsv += [
          oItem.codSegmento,
          oItem.segmento,
          oItem.mes,
          oItem.ano,
          oItem.meta
        ].map(this._escapeCsvValue).join(",") + "\n";
      });

      this._downloadCsv(sCsv, "orcamento_export.csv");
      MessageToast.show(this._getText("metaExportSuccess"));
    },

    _escapeCsvValue(vValue) {
      return `"${String(vValue ?? "").replace(/"/g, '""')}"`;
    },

    onImportClick() {
      const oInput = document.createElement("input");

      oInput.type = "file";
      oInput.accept = ".csv";
      oInput.onchange = (oEvent) => {
        const oFile = oEvent.target.files[0];

        if (!oFile) {
          return;
        }

        const oReader = new FileReader();
        oReader.onload = (oLoadEvent) => {
          this._importFromCsv(oLoadEvent.target.result);
        };
        oReader.readAsText(oFile);
      };
      oInput.click();
    },

    _downloadCsv(sCsv, sFileName) {
      const oBlob = new Blob([sCsv], { type: "text/csv;charset=utf-8" });
      const oLink = document.createElement("a");
      const sUrl = URL.createObjectURL(oBlob);

      oLink.setAttribute("href", sUrl);
      oLink.setAttribute("download", sFileName);
      oLink.style.visibility = "hidden";
      document.body.appendChild(oLink);
      oLink.click();
      document.body.removeChild(oLink);
      URL.revokeObjectURL(sUrl);
    },

    _importFromCsv(sContent) {
      const aMeta = this.getView().getModel().getProperty("/meta") || [];
      const aLines = sContent.trim().split(/\r?\n/);

      try {
        aLines.slice(1).forEach((sLine, iIndex) => {
          if (!sLine.trim()) {
            return;
          }

          const aParts = sLine.split(",").map((sPart) => sPart.replace(/^"|"$/g, "").replace(/""/g, '"'));
          aMeta.push(this._createBudgetItem(aMeta.length + iIndex + 1, {
            codSegmento: aParts[0],
            segmento: aParts[1],
            mes: aParts[2],
            ano: aParts[3],
            meta: Number(aParts[4]) || 0
          }));
        });

        this.getView().getModel().setProperty("/meta", aMeta);
        this._syncValueHelps();
        this._updateTotal();
        MessageToast.show(this._getText("metaImportSuccess", [aLines.length - 1]));
      } catch (oError) {
        MessageBox.error(this._getText("metaImportError", [oError.message]));
      }
    },

    onAddMeta() {
      const oModel = this.getView().getModel();
      const aMeta = oModel.getProperty("/meta") || [];
      const oNewMeta = this._createBudgetItem(aMeta.length + 1, {
        codSegmento: this.getView().getModel("metaView").getProperty("/filterCustomerGroup") || "",
        mes: "01",
        ano: new Date().getFullYear().toString(),
        meta: 0
      });

      aMeta.push(oNewMeta);
      oModel.setProperty("/meta", aMeta);
      this._syncValueHelps();
      this._updateTotal();
      MessageToast.show(this._getText("metaAdded"));
    },

    _createBudgetItem(iId, oData) {
      const sMes = this._normalizeMonth(oData.mes);
      const sAno = this._normalizeYear(oData.ano);

      return {
        id: String(iId),
        codSegmento: oData.codSegmento || "",
        segmento: oData.segmento || "",
        mes: sMes,
        ano: sAno,
        meta: Number(oData.meta) || 0,
        budgetValue: Number(oData.meta) || 0,
        kdgrp: oData.codSegmento || "",
        dataReferencia: sAno && sMes ? `${sAno}-${sMes}-01` : ""
      };
    },

    onDeleteMeta() {
      const oTable = this.byId("metaTable");
      const aSelectedItems = oTable.getSelectedItems();

      if (aSelectedItems.length === 0) {
        MessageToast.show(this._getText("selectMetaToDelete"));
        return;
      }

      MessageBox.confirm(this._getText("deleteConfirm"), {
        onClose: (sAction) => {
          if (sAction === MessageBox.Action.OK) {
            const oModel = this.getView().getModel();
            const aMeta = oModel.getProperty("/meta").filter((oItem, iIndex) => {
              return !aSelectedItems.some((oSelectedItem) => Number(oSelectedItem.getBindingContext().getPath().split("/").pop()) === iIndex);
            });

            oModel.setProperty("/meta", aMeta);
            oTable.clearSelection();
            this._syncValueHelps();
            this._updateTotal();
            MessageToast.show(this._getText("metaDeleteSuccess"));
          }
        }
      });
    },

    onCopyData() {
      const aSelectedItems = this.byId("metaTable").getSelectedItems();

      if (aSelectedItems.length === 0) {
        MessageToast.show(this._getText("selectMetaToCopy"));
        return;
      }

      const sCopyData = aSelectedItems.map((oItem) => {
        const oData = oItem.getBindingContext().getObject();
        return [oData.codSegmento, oData.segmento, oData.mes, oData.ano, oData.meta].join("\t");
      }).join("\n");

      navigator.clipboard.writeText(sCopyData).then(() => {
        MessageToast.show(this._getText("clipboardCopySuccess"));
      }).catch(() => {
        MessageBox.error(this._getText("clipboardCopyError"));
      });
    },

    onPasteData() {
      navigator.clipboard.readText().then((sText) => {
        this._parsePastedData(sText);
      }).catch(() => {
        MessageBox.error(this._getText("clipboardAccessError"));
      });
    },

    _parsePastedData(sText) {
      const oModel = this.getView().getModel();
      const aData = oModel.getProperty("/meta") || [];
      const aLines = sText.trim().split("\n");

      try {
        aLines.forEach((sLine, iIndex) => {
          const aParts = sLine.split("\t");

          if (aParts.length < 5) {
            return;
          }

          aData.push(this._createBudgetItem(aData.length + iIndex + 1, {
            codSegmento: aParts[0],
            segmento: aParts[1],
            mes: aParts[2],
            ano: aParts[3],
            meta: Number(aParts[4]) || 0
          }));
        });

        oModel.setProperty("/meta", aData);
        this._syncValueHelps();
        this._updateTotal();
        MessageToast.show(this._getText("pasteSuccess", [aLines.length]));
      } catch (oError) {
        MessageBox.error(this._getText("pasteError", [oError.message]));
      }
    },

    onMetaChange(oEvent) {
      const oContext = oEvent && oEvent.getSource && oEvent.getSource().getBindingContext();

      if (oContext) {
        this._syncLineTechnicalFields(oContext);
      }

      this._syncValueHelps();
      this._updateTotal();
    },

    _syncLineTechnicalFields(oContext) {
      const oModel = oContext.getModel();
      const sPath = oContext.getPath();
      const oItem = oContext.getObject();
      const sMes = this._normalizeMonth(oItem.mes);
      const sAno = this._normalizeYear(oItem.ano);
      const iMeta = Number(oItem.meta) || 0;

      oModel.setProperty(`${sPath}/mes`, sMes);
      oModel.setProperty(`${sPath}/budgetValue`, iMeta);
      oModel.setProperty(`${sPath}/kdgrp`, oItem.codSegmento || "");
      oModel.setProperty(`${sPath}/dataReferencia`, sAno && sMes ? `${sAno}-${sMes}-01` : "");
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

    onSearchMeta(oEvent) {
      const sQuery = oEvent.getParameter("query");
      const aFilters = [];

      if (sQuery) {
        aFilters.push(new Filter({
          filters: [
            new Filter("codSegmento", FilterOperator.Contains, sQuery),
            new Filter("segmento", FilterOperator.Contains, sQuery)
          ],
          and: false
        }));
      }

      this.byId("metaTable").getBinding("items").filter(aFilters);
    }
  });
});
