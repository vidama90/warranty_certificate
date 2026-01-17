sap.ui.define([
    "sap/ui/core/Fragment",
    "sap/m/Label",
    "sap/ui/table/Column",
    "sap/m/SearchField",
    "sap/ui/model/type/String",
    "sap/m/Column",
    "sap/m/Text",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Context",
], function (Fragment, Label, UIColumn, SearchField, TypeString, MColumn, Text, JSONModel, MessageBox, Filter, FilterOperator, Context) {
    'use strict';

    const vhMAP = [
        { key: "MATNR", entity: "/I_DeliveryDocumentStdVH", label1: "DeliveryDocument", element1: "DeliveryDocument" }
    ];
    var selectedInput = "";

    return {
        onInit: function () {

            //this.getView().setModel(oModel);

            var that = this;
            //this.getView().bindElement({ path: "/SFormInput('1')", model: "Op" });

        },
        onOpenDialog: function (oEvent) {
            if (!this.paramDialog) {
                Fragment.load({
                    id: "ParameterInput",
                    name: "com.atg.otc.warrantycert.ext.fragment.Input",
                    type: "XML",
                    controller: this
                }).then(oDialog => {
                    // create an entry of the Products collection with the specified properties and values
                    var oForm = Fragment.byId("ParameterInput", "smartForm");
                    var oModel = this.getView().getModel();
                    var oContext = oModel.createEntry("/Z_C_OTC_WAR_CERT_HEAD", { properties: { DeliveryDocument: "", Version: "", WcertNo: "" } });
                    // binding against this entity
                    oForm.setBindingContext(oContext);
                    //Fragment.byId("ParameterInput","smartForm").bindElement({ path: "/SFormInput('1')"});
                    this.paramDialog = oDialog;
                    this.getView().addDependent(oDialog);
                    this.paramDialog.open();
                });
            } else {
                var vModel = this.paramDialog.getModel("data");
                var userInput = vModel.setProperty("/userInput/matnrs", "");
                this.paramDialog.open();
            }
        },

        bindModelContext: function (oEvent) {
            var sModdel = new JSONModel({ userInput: { matnrs: [], plctdt: new Date(), ustock: true, pirefdt: '' } });
            oEvent.getSource().setModel(sModdel, "data");
        },

        createPhyInv: function (oEvent) {
            const oModel = this.getView().getModel(),
                vModel = this.paramDialog.getModel("data"),
                userInput = vModel.getProperty("/userInput");

            // Get the values from the Multi Inputs
            var matnrs = [];

            let deliveryIds = "";
            //Multi Input Values
            vhMAP.map(obj => obj.key).forEach(lv_key => {
                var mInput = Fragment.byId("ParameterInput", `multiInput-${lv_key}`);


                switch (lv_key) {
                    case "MATNR":
                        mInput.getTokens().forEach(oToken => {
                            matnrs.push({ "DeliveryDocument": oToken.getKey() });
                            deliveryIds += oToken.getKey() + " , ";

                        });
                        break;

                    default:
                        break;
                }
            });

            //Other Inputs
            const input_mode = Fragment.byId("ParameterInput", "input-mode");

            var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                "WCertNo": "xxx",
                "DeliveryList": deliveryIds,
                "Version": ''
            });
            oPromise.then(
                (aResponse, oData) => {
                    // perform further manipulation based on data
                    aResponse.forEach((e) => {
                        if (e.response.data) {
                            vModel.setProperty("/userInput/version", e.response.data.Version);
                            oData = e.response.data;
                        }

                    });
                    if (oData) {
                        var oNavCtrl = this.extensionAPI.getNavigationController();
                        var oBindingCtx = this.getView().getBindingContext();
                        var sPath = "/Z_C_OTC_WAR_CERT_VERS(WcertNo='" + oData.WcertNo + "',Version='" + oData.Version + "')";
                        var context = new Context(oBindingCtx, sPath);
                        oNavCtrl.navigateInternal(context);
                    }
                    else {
                        MessageBox.success('Error Occured.')
                    }
                    //MessageBox.success('Warranty Certificate was created successfully')
                },
                (oError) => {
                    //ar oSAPerrror = JSON.parse(oError[0].error.response.responseText).
                    vModel.setProperty("/userInput/version", '');
                    MessageBox.error(
                        this._getErrorMessageFromOdataError(oError), {
                        icon: MessageBox.Icon.Error,
                        title: "Print Error",
                    }
                    );
                });
        },

        onRequiredInputChange: function (oEvent) {
            var sValueState = "None";
            var oInput = oEvent.getSource();

            if (oInput.getValue()) {
                sValueState = "None";
            }
            oInput.setValueState(sValueState);
        },

        onCloseDialog: function (oEvent) {
            // this.getView().getModel(),
            //     vModel = this.paramDialog.getModel("data"),
            //     userInput = vModel.setProperty("/userInput/","");
            oEvent.getSource().getParent().close();
        },

        onValueHelpRequested: function (oEvent) {
            var inputKey = oEvent.getSource().getId().split("-").pop();
            selectedInput = inputKey;

            const vhProp = vhMAP.find(({ key }) => key === inputKey);

            this._oBasicSearchField = new SearchField();
            this.loadFragment({
                id: "plantVH",
                name: "com.atg.otc.warrantycert.ext.fragment.ValueHelpDialogFilterbar"
            }).then(oDialog => {
                var oFilterBar = oDialog.getFilterBar(), oColumnPlant, oColumnPlantName;
                this._oVHD = oDialog;

                // Set key fields for filtering in the Define Conditions Tab
                oDialog.setRangeKeyFields([{
                    label: vhProp.label1,
                    key: vhProp.element1,
                    type: "string",
                    typeInstance: new TypeString({}, {
                        maxLength: 10
                    })
                }]);

                oDialog.setKey(vhProp.element1);
                oDialog.setTitle(vhProp.label1)

                // Set Basic Search for FilterBar
                oFilterBar.setFilterBarExpanded(false);
                oFilterBar.setBasicSearch(this._oBasicSearchField);

                // Trigger filter bar search when the basic search is fired
                this._oBasicSearchField.attachSearch(function () {
                    oFilterBar.search();
                });

                oDialog.getTableAsync().then(oTable => {
                    oTable.setModel(this.getView().getModel());

                    // For Desktop and tabled the default table is sap.ui.table.Table
                    if (oTable.bindRows) {
                        // Bind rows to the ODataModel and add columns
                        oTable.bindAggregation("rows", {
                            path: vhProp.entity,
                            events: {
                                dataReceived: function () {
                                    oDialog.update();
                                }
                            }
                        });
                        oColumnPlant = new UIColumn({
                            label: new Label({ text: vhProp.label1 }),
                            template: new Text({ wrapping: false, text: `{${vhProp.element1}}` })
                        });
                        oColumnPlantName = new UIColumn({
                            label: new Label({ text: vhProp.label2 }),
                            template: new Text({ wrapping: false, text: `{${vhProp.element2}}` })
                        });
                        oTable.addColumn(oColumnPlant);
                        oTable.addColumn(oColumnPlantName);
                    }

                    // For Mobile the default table is sap.m.Table
                    if (oTable.bindItems) {
                        // Bind items to the ODataModel and add columns
                        oTable.bindAggregation("items", {
                            path: vhProp.entity,
                            template: new ColumnListItem({
                                cells: [new Label({ text: `{${vhProp.element1}}` }), new Label({ text: `{${vhProp.element2}}` })]
                            }),
                            events: {
                                dataReceived: function () {
                                    oDialog.update();
                                }
                            }
                        });
                        oTable.addColumn(new MColumn({ header: new Label({ text: vhProp.label1 }) }));
                        oTable.addColumn(new MColumn({ header: new Label({ text: vhProp.label2 }) }));
                    }
                    oDialog.update();
                });
                var _oMultiInput = Fragment.byId("ParameterInput", `multiInput-${inputKey}`);
                oDialog.setTokens(_oMultiInput.getTokens());
                oDialog.open();
            });
        },

        onValueHelpOkPress: function (oEvent) {
            var _oMultiInput = Fragment.byId("ParameterInput", `multiInput-${selectedInput}`);
            var aTokens = oEvent.getParameter("tokens");
            _oMultiInput.setTokens(aTokens);
            this._oVHD.close();
        },

        onValueHelpCancelPress: function () {
            this._oVHD.close();
        },

        onValueHelpAfterClose: function () {
            this._oVHD.destroy();
            const oModel = this.getView().getModel(),
                vModel = this.paramDialog.getModel("data"),
                userInput = vModel.getProperty("/userInput");

            // Get the values from the Multi Inputs
            var matnrs = [];

            let deliveryIds = "";
            //Multi Input Values
            vhMAP.map(obj => obj.key).forEach(lv_key => {
                var mInput = Fragment.byId("ParameterInput", `multiInput-${lv_key}`);


                switch (lv_key) {
                    case "MATNR":
                        mInput.getTokens().forEach(oToken => {
                            matnrs.push({ "DeliveryDocument": oToken.getKey() });
                            deliveryIds += oToken.getKey() + " , ";

                        });
                        break;

                    default:
                        break;
                }
            });

            //Other Inputs
            const input_mode = Fragment.byId("ParameterInput", "input-mode");

            var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                "WCertNo": "xxx",
                "DeliveryList": deliveryIds,
                "Version": 'GET'
            });
            oPromise.then(
                (aResponse, oData) => {
                    // perform further manipulation based on data
                    aResponse.forEach((e) => {
                        if (e.response.data) {
                            vModel.setProperty("/userInput/version", e.response.data.Version);
                        }

                    });
                },
                (oError) => {
                    //BusyIndicator.hide();
                    MessageBox.error(
                        this._getErrorMessageFromOdataError(oError), {
                        icon: MessageBox.Icon.Error,
                        title: "Print Error",
                    }
                    );
                    //MessageBox.error(oError[0].error.response.responseText);
                });
        },


        _getErrorMessageFromOdataError: function (aError) {
            return JSON.parse(aError[0].error.response.responseText).error.message.value
        },

        getVersion: function (oEvent) {
            var delDocs = [];
            oEvent.getSource().getTokens().forEach((e, i) => {
                if (e.getKey().incldues('range')) {
                    if (e.getText().incldues('=')) {
                        delDocs.push(e.getText().slice(1));
                    };
                    if (e.getText().incldues('...')) {
                        const arrBetween = text.split("...");
                        delDocs.push(e.getText().slice(1));
                    };
                    var oFilter = new Filter({
                        path: 'DelDoc', // Field to filter
                        operator: FilterOperator.BETWEEN,
                        value1: arrBetween[0].trim(), // Start date
                        value2: arrBetween[1].trim()  // End date
                    });

                    this.getModel().read('/Z_I_OTC_Wcert_DelDocVH', {
                        filters: [oFilter],
                        success: function (oData) {
                            // Process the filtered data
                            console.log(oData);
                        },
                        error: function (oError) {
                            // Handle errors
                            console.error(oError);
                        }
                    });

                }
            });
        },
        onFilterBarSearch: function (oEvent) {
            const oVHD = this._oVHD;

            //Set Busy
            oVHD.getTable().setBusy(true);

            var sSearchQuery = this._oBasicSearchField.getValue(),
                aSelectionSet = oEvent.getParameter("selectionSet");

            var aFilters = aSelectionSet.reduce(function (aResult, oControl) {
                if (oControl.getValue()) {
                    aResult.push(new Filter({
                        path: oControl.getName(),
                        operator: FilterOperator.Contains,
                        value1: oControl.getValue()
                    }));
                }

                return aResult;
            }, []);

            var inputKey = oVHD.getProperty("key");
            const vhProp = vhMAP.find(({ element1 }) => element1 === inputKey);

            var pFilters = [new Filter({ path: vhProp.element1, operator: FilterOperator.Contains, value1: sSearchQuery })];

            if (vhProp.element2 === "ProductTypeCode" && sSearchQuery.length > 2) {
                sSearchQuery = sSearchQuery.substring(0, 2);
            }
            // pFilters.push(
            //     new Filter({ path: vhProp.element2, operator: FilterOperator.Contains, value1: sSearchQuery })
            // )

            if (vhProp) {
                aFilters.push(new Filter({ filters: pFilters, and: false }));

                var oFilter = new Filter({ filters: aFilters, and: true });

                oVHD.getTableAsync().then(oTable => {
                    if (oTable.bindRows) {
                        oTable.getBinding("rows").filter(oFilter);
                    }
                    if (oTable.bindItems) {
                        oTable.getBinding("items").filter(oFilter);
                    }
                    oVHD.update();
                    oVHD.getTable().setBusy(false);
                });
            }
        }
    };
});