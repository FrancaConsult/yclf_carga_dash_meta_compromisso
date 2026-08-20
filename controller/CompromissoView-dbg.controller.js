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

  return BaseController.extend("yclfcargametacompromisso.controller.CompromissoView", {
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
        compromissoCount: 0,
        selectedCompromissoType: this._getCompromissoTypeFromSelectedTab(),
        filterDate: "",
        filterCustomerGroup: "",
        filterSalesOffice: "",
        filterMaterialPriceGroup: "",
        customerGroupHelp: [],
        salesOfficeHelp: [],
        materialPriceGroupHelp: []
      });

      this.getView().setModel(oModel, "compromissoView");
      this._initializeFilterBarVariant();
      this._bindLocalProperties();

      setTimeout(() => {
        this._syncSelectedCompromissoAlias();
        this._syncValueHelps();
        this._updateTotal();
      }, 100);
    },

    _initializeFilterBarVariant() {
      const oFilterBar = this.byId("compromissoFilterBar");
      const oSmartVariantManagement = this.byId("compromissoSmartVariantManagement");

      if (!oFilterBar) {
        return;
      }

      oFilterBar.registerFetchData(() => {
        const oModel = this.getView().getModel("compromissoView");

        return {
          filterDate: oModel.getProperty("/filterDate"),
          filterCustomerGroup: oModel.getProperty("/filterCustomerGroup"),
          filterSalesOffice: oModel.getProperty("/filterSalesOffice"),
          filterMaterialPriceGroup: oModel.getProperty("/filterMaterialPriceGroup")
        };
      });

      oFilterBar.registerApplyData((oVariantContent) => {
        const oModel = this.getView().getModel("compromissoView");
        const oContent = oVariantContent || {};

        oModel.setProperty("/filterDate", oContent.filterDate || "");
        oModel.setProperty("/filterCustomerGroup", oContent.filterCustomerGroup || "");
        oModel.setProperty("/filterSalesOffice", oContent.filterSalesOffice || "");
        oModel.setProperty("/filterMaterialPriceGroup", oContent.filterMaterialPriceGroup || "");
        this.onFilterChange(true);
      });

      oFilterBar.registerGetFiltersWithValues(() => {
        const oModel = this.getView().getModel("compromissoView");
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

        return oFilterBar.getFilterGroupItems().filter((oItem) => {
          return aFilterNames.indexOf(oItem.getName()) > -1;
        });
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
          if (oEvent.getPath() === "/selectedTab") {
            const sSelectedTab = oEvent.getParameter("value");

            if (sSelectedTab === "compromisso" || sSelectedTab === "compromissoMetaQtd") {
              this.getView().getModel("compromissoView").setProperty(
                "/selectedCompromissoType",
                sSelectedTab === "compromissoMetaQtd" ? "META_QTD" : "DIARIO"
              );
              this._syncSelectedCompromissoAlias();
              this.onFilterChange(true);
            }
          }

          if (["/compromisso", "/compromissoDiario", "/compromissoMetaQtd", "/consultoriaHelp"].indexOf(oEvent.getPath()) > -1) {
            this._syncValueHelps();
            this._updateTotal();
          }
        });
      }
    },

    _syncValueHelps() {
      const aCompromisso = this._getAllCompromissoData();
      const oViewModel = this.getView().getModel("compromissoView");

      oViewModel.setProperty("/customerGroupHelp", this._mergeUniqueHelp(
        this._getCustomerGroupMockData(),
        this._buildUniqueHelp(aCompromisso, "codSegmento", "segmento")
      ));
      oViewModel.setProperty("/salesOfficeHelp", this._mergeUniqueHelp(
        this._getSalesOfficeMockData(),
        this._buildUniqueHelp(aCompromisso, "codConsultoria", "consultoria")
      ));
      oViewModel.setProperty("/materialPriceGroupHelp", this._mergeUniqueHelp(
        this._getMaterialPriceGroupMockData(),
        this._buildUniqueHelp(aCompromisso, "codFamilia", "familia")
      ));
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

    _getAllCompromissoData() {
      const oModel = this.getView().getModel();

      if (!oModel) {
        return [];
      }

      return [
        ...(oModel.getProperty("/compromissoDiario") || []),
        ...(oModel.getProperty("/compromissoMetaQtd") || [])
      ];
    },

    _getSelectedCompromissoPath() {
      const sType = this.getView().getModel("compromissoView").getProperty("/selectedCompromissoType");

      return sType === "META_QTD" ? "/compromissoMetaQtd" : "/compromissoDiario";
    },

    _getCompromissoTypeFromSelectedTab() {
      const oModel = this.getView().getModel();
      const sSelectedTab = oModel && oModel.getProperty("/selectedTab");

      return sSelectedTab === "compromissoMetaQtd" ? "META_QTD" : "DIARIO";
    },

    _syncSelectedCompromissoAlias() {
      const oModel = this.getView().getModel();

      if (!oModel) {
        return;
      }

      oModel.setProperty("/compromisso", oModel.getProperty(this._getSelectedCompromissoPath()) || []);
    },

    _setSelectedCompromissoData(aCompromisso) {
      const oModel = this.getView().getModel();

      if (!oModel) {
        return;
      }

      oModel.setProperty(this._getSelectedCompromissoPath(), aCompromisso);
      oModel.setProperty("/compromisso", aCompromisso);
    },

    _updateTotal() {
      const aCompromisso = this.getView().getModel().getProperty("/compromisso") || [];
      const iTotal = aCompromisso.reduce((iSum, oItem) => iSum + (Number(oItem.quantidadeCompromisso) || 0), 0);
      const oViewModel = this.getView().getModel("compromissoView");

      oViewModel.setProperty("/totalValue", iTotal);
      oViewModel.setProperty("/compromissoCount", aCompromisso.length);
    },

    formatRecordCount(aData) {
      return this._getText("recordCountLabel", [aData ? aData.length : 0]);
    },

    onCustomerGroupValueHelp() {
      this._openFilterValueHelp({
        title: this._getText("customerGroupFilterLabel"),
        path: "/customerGroupHelp",
        property: "/filterCustomerGroup"
      });
    },

    onSalesOfficeValueHelp() {
      this._openFilterValueHelp({
        title: this._getText("salesOfficeFilterLabel"),
        path: "/salesOfficeHelp",
        property: "/filterSalesOffice"
      });
    },

    onMaterialPriceGroupValueHelp() {
      this._openFilterValueHelp({
        title: this._getText("materialPriceGroupFilterLabel"),
        path: "/materialPriceGroupHelp",
        property: "/filterMaterialPriceGroup"
      });
    },

    onConsultoriaValueHelp(oEvent) {
      this._openLineValueHelp({
        title: this._getText("consultoriaLabel"),
        path: "/salesOfficeHelp",
        codeProperty: "codConsultoria",
        textProperty: "consultoria",
        context: oEvent.getSource().getBindingContext()
      });
    },

    _openFilterValueHelp(oConfig) {
      this._openValueHelp({
        title: oConfig.title,
        path: `compromissoView>${oConfig.path}`,
        modelName: "compromissoView",
        confirm: (oSelectedContext) => {
          this.getView().getModel("compromissoView").setProperty(oConfig.property, oSelectedContext.getProperty("key"));
          this.onFilterChange();
        }
      });
    },

    _openLineValueHelp(oConfig) {
      this._openValueHelp({
        title: oConfig.title,
        path: `compromissoView>${oConfig.path}`,
        modelName: "compromissoView",
        confirm: (oSelectedContext) => {
          const oModel = oConfig.context.getModel();
          const sPath = oConfig.context.getPath();

          oModel.setProperty(`${sPath}/${oConfig.codeProperty}`, oSelectedContext.getProperty("key"));
          oModel.setProperty(`${sPath}/${oConfig.textProperty}`, oSelectedContext.getProperty("text"));
          this.onCompromissoChange({ context: oConfig.context });
        }
      });
    },

    _openValueHelp(oConfig) {
      const oDialog = new SelectDialog({
        title: oConfig.title,
        items: {
          path: oConfig.path,
          template: new StandardListItem({
            title: `{${oConfig.modelName}>key}`,
            description: `{${oConfig.modelName}>text}`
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

          oConfig.confirm(oSelectedItem.getBindingContext(oConfig.modelName));
        },
        afterClose: () => {
          oDialog.destroy();
        }
      });

      this.getView().addDependent(oDialog);
      oDialog.open();
    },

    onFilterChange(bSkipVariantDirty) {
      const oModel = this.getView().getModel("compromissoView");
      const sDate = oModel.getProperty("/filterDate");
      const sCustomerGroup = oModel.getProperty("/filterCustomerGroup");
      const sSalesOffice = oModel.getProperty("/filterSalesOffice");
      const sMaterialPriceGroup = oModel.getProperty("/filterMaterialPriceGroup");
      const aFilters = [];

      if (sDate) {
        aFilters.push(new Filter({
          path: "dataReferencia",
          test: (sValue) => String(sValue || "") === `${sDate.substring(0, 7)}-01`
        }));
      }
      if (sCustomerGroup) {
        aFilters.push(new Filter({ path: "codSegmento", test: (sValue) => sValue === sCustomerGroup }));
      }
      if (sSalesOffice) {
        aFilters.push(new Filter({ path: "codConsultoria", test: (sValue) => sValue === sSalesOffice }));
      }
      if (sMaterialPriceGroup) {
        aFilters.push(new Filter({ path: "codFamilia", test: (sValue) => sValue === sMaterialPriceGroup }));
      }

      this._applyTableFilters(aFilters);

      if (bSkipVariantDirty !== true) {
        this._markFilterBarVariantModified();
      }
    },

    onClearFilters() {
      const oModel = this.getView().getModel("compromissoView");

      oModel.setProperty("/filterDate", "");
      oModel.setProperty("/filterCustomerGroup", "");
      oModel.setProperty("/filterSalesOffice", "");
      oModel.setProperty("/filterMaterialPriceGroup", "");
      this._applyTableFilters([]);
      this._markFilterBarVariantModified();
    },

    _markFilterBarVariantModified() {
      const oVariantManagement = this.byId("compromissoSmartVariantManagement");

      if (oVariantManagement && oVariantManagement.currentVariantSetModified) {
        oVariantManagement.currentVariantSetModified(true);
      }
    },

    _applyTableFilters(aFilters) {
      const oTable = this.byId("compromissoTable");
      const oBinding = oTable && oTable.getBinding("items");

      if (oBinding) {
        oBinding.filter(aFilters);
        this.getView().getModel("compromissoView").setProperty("/compromissoCount", oBinding.getLength());
      }
    },

    onListReportTabSelect(oEvent) {
      const sKey = oEvent.getParameter("key");

      this.getView().getModel().setProperty("/selectedTab", sKey);

      if (sKey === "compromisso" || sKey === "compromissoMetaQtd") {
        this.getView().getModel("compromissoView").setProperty(
          "/selectedCompromissoType",
          sKey === "compromissoMetaQtd" ? "META_QTD" : "DIARIO"
        );
        this._syncSelectedCompromissoAlias();
        this.byId("compromissoTable").clearSelection();
        this.onFilterChange(true);
        this._syncValueHelps();
        this._updateTotal();
      }
    },

    onExportClick() {
      const aCompromisso = this.getView().getModel().getProperty("/compromisso") || [];

      if (aCompromisso.length === 0) {
        MessageToast.show(this._getText("noCompromissoToExport"));
        return;
      }

      let sCsv = this._getText("compromissoCsvHeader") + "\n";

      aCompromisso.forEach((oItem) => {
        sCsv += [
          oItem.idCompromisso,
          oItem.codSegmento,
          oItem.segmento,
          oItem.codConsultoria,
          oItem.consultoria,
          oItem.codFamilia,
          oItem.familia,
          oItem.quantidadeCompromisso,
          oItem.mes,
          oItem.ano
        ].map(this._escapeCsvValue).join(",") + "\n";
      });

      this._downloadCsv(sCsv, "compromisso_export.csv");
      MessageToast.show(this._getText("compromissoExportSuccess"));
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
      const aCompromisso = this.getView().getModel().getProperty("/compromisso") || [];
      const aLines = sContent.trim().split(/\r?\n/);

      try {
        aLines.slice(1).forEach((sLine, iIndex) => {
          if (!sLine.trim()) {
            return;
          }

          const aParts = sLine.split(",").map((sPart) => sPart.replace(/^"|"$/g, "").replace(/""/g, '"'));
          aCompromisso.push(this._createCompromissoItem(aCompromisso.length + iIndex + 1, {
            idCompromisso: aParts[0],
            codSegmento: aParts[1],
            segmento: aParts[2],
            codConsultoria: aParts[3],
            consultoria: aParts[4],
            codFamilia: aParts[5],
            familia: aParts[6],
            quantidadeCompromisso: Number(aParts[7]) || 0,
            mes: aParts[8],
            ano: aParts[9]
          }));
        });

        this._setSelectedCompromissoData(aCompromisso);
        this._syncValueHelps();
        this._updateTotal();
        MessageToast.show(this._getText("compromissoImportSuccess", [aLines.length - 1]));
      } catch (oError) {
        MessageBox.error(this._getText("compromissoImportError", [oError.message]));
      }
    },

    onAddCompromisso() {
      const oModel = this.getView().getModel();
      const aCompromisso = oModel.getProperty("/compromisso") || [];
      const oNewCompromisso = this._createCompromissoItem(aCompromisso.length + 1, {
        idCompromisso: "TGTID",
        codSegmento: this.getView().getModel("compromissoView").getProperty("/filterCustomerGroup") || "",
        codConsultoria: this.getView().getModel("compromissoView").getProperty("/filterSalesOffice") || "",
        codFamilia: this.getView().getModel("compromissoView").getProperty("/filterMaterialPriceGroup") || "",
        mes: "01",
        ano: new Date().getFullYear().toString()
      });

      aCompromisso.push(oNewCompromisso);
      this._setSelectedCompromissoData(aCompromisso);
      this._syncValueHelps();
      this._updateTotal();
      MessageToast.show(this._getText("compromissoAdded"));
    },

    _createCompromissoItem(iId, oData) {
      return {
        id: String(iId),
        tipoCompromisso: this.getView().getModel("compromissoView").getProperty("/selectedCompromissoType"),
        idCompromisso: oData.idCompromisso || "",
        codSegmento: oData.codSegmento || "",
        segmento: oData.segmento || "",
        codConsultoria: oData.codConsultoria || "",
        consultoria: oData.consultoria || "",
        codFamilia: oData.codFamilia || "",
        familia: oData.familia || "",
        quantidadeCompromisso: Number(oData.quantidadeCompromisso) || 0,
        mes: oData.mes || "",
        ano: oData.ano || "",
        kdgrp: oData.codSegmento || "",
        vkgrp: oData.codConsultoria || "",
        kondm: oData.codFamilia || "",
        dataReferencia: oData.ano && oData.mes ? `${oData.ano}-${String(oData.mes).padStart(2, "0")}-01` : ""
      };
    },

    onDeleteCompromisso() {
      const oTable = this.byId("compromissoTable");
      const aSelectedItems = oTable.getSelectedItems();

      if (aSelectedItems.length === 0) {
        MessageToast.show(this._getText("selectCompromissoToDelete"));
        return;
      }

      MessageBox.confirm(this._getText("deleteConfirm"), {
        onClose: (sAction) => {
          if (sAction === MessageBox.Action.OK) {
            const oModel = this.getView().getModel();
            const aCompromisso = oModel.getProperty("/compromisso").filter((oItem, iIndex) => {
              return !aSelectedItems.some((oSelectedItem) => Number(oSelectedItem.getBindingContext().getPath().split("/").pop()) === iIndex);
            });

            this._setSelectedCompromissoData(aCompromisso);
            oTable.clearSelection();
            this._syncValueHelps();
            this._updateTotal();
            MessageToast.show(this._getText("compromissoDeleteSuccess"));
          }
        }
      });
    },

    onCopyData() {
      const aSelectedItems = this.byId("compromissoTable").getSelectedItems();

      if (aSelectedItems.length === 0) {
        MessageToast.show(this._getText("selectCompromissoToCopy"));
        return;
      }

      const sCopyData = aSelectedItems.map((oItem) => {
        const oData = oItem.getBindingContext().getObject();
        return [
          oData.idCompromisso,
          oData.codSegmento,
          oData.segmento,
          oData.codConsultoria,
          oData.consultoria,
          oData.codFamilia,
          oData.familia,
          oData.quantidadeCompromisso,
          oData.mes,
          oData.ano
        ].join("\t");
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
      const aData = oModel.getProperty("/compromisso") || [];
      const aLines = sText.trim().split("\n");

      try {
        aLines.forEach((sLine, iIndex) => {
          const aParts = sLine.split("\t");

          if (aParts.length < 10) {
            return;
          }

          aData.push(this._createCompromissoItem(aData.length + iIndex + 1, {
            idCompromisso: aParts[0],
            codSegmento: aParts[1],
            segmento: aParts[2],
            codConsultoria: aParts[3],
            consultoria: aParts[4],
            codFamilia: aParts[5],
            familia: aParts[6],
            quantidadeCompromisso: Number(aParts[7]) || 0,
            mes: aParts[8],
            ano: aParts[9]
          }));
        });

        this._setSelectedCompromissoData(aData);
        this._syncValueHelps();
        this._updateTotal();
        MessageToast.show(this._getText("pasteSuccess", [aLines.length]));
      } catch (oError) {
        MessageBox.error(this._getText("pasteError", [oError.message]));
      }
    },

    onCompromissoChange(oEvent) {
      const oContext = oEvent && oEvent.context
        ? oEvent.context
        : oEvent && oEvent.getSource && oEvent.getSource().getBindingContext();

      if (oContext) {
        this._syncLineTechnicalFields(oContext);
      }

      this._setSelectedCompromissoData(this.getView().getModel().getProperty("/compromisso") || []);
      this._syncValueHelps();
      this._updateTotal();
    },

    _syncLineTechnicalFields(oContext) {
      const oModel = oContext.getModel();
      const sPath = oContext.getPath();
      const oItem = oContext.getObject();
      const sMes = String(oItem.mes || "").padStart(2, "0");
      const sAno = String(oItem.ano || "");

      oModel.setProperty(`${sPath}/mes`, sMes);
      oModel.setProperty(`${sPath}/kdgrp`, oItem.codSegmento || "");
      oModel.setProperty(`${sPath}/vkgrp`, oItem.codConsultoria || "");
      oModel.setProperty(`${sPath}/kondm`, oItem.codFamilia || "");
      oModel.setProperty(`${sPath}/dataReferencia`, sAno && sMes ? `${sAno}-${sMes}-01` : "");
    },

    onSearchCompromisso(oEvent) {
      const sQuery = oEvent.getParameter("query");
      const aFilters = [];

      if (sQuery) {
        aFilters.push(new Filter({
          filters: [
            new Filter("idCompromisso", FilterOperator.Contains, sQuery),
            new Filter("segmento", FilterOperator.Contains, sQuery),
            new Filter("consultoria", FilterOperator.Contains, sQuery),
            new Filter("familia", FilterOperator.Contains, sQuery)
          ],
          and: false
        }));
      }

      this.byId("compromissoTable").getBinding("items").filter(aFilters);
    }
  });
});
