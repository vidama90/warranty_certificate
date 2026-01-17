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
        settBindingContext: function (params) {
            // create an entry of the Products collection with the specified properties and values
            var oForm = Fragment.byId("ParameterInput", "SmartForm");
            var oModel = this.getView().getModel();
            var oContext = oModel.createEntry("/Z_C_OTC_WAR_CERT_VERS", { properties: { Version: "xxx", WcertNo: "xxCCx" } });


            var header = {
                Version: "", WcertNo: "", to_item: {}
            };
            var item = { Version: "", WcertNo: "", DelNo: "0000000", Item: "" };
            var oData = {
                d: header
            }

            oData.d.to_item = {
                results: [item]
            }

            oModel.create("/Z_C_OTC_WAR_CERT_VERS", oData);

            // binding against this entity
            //oForm.setBindingContext(oContext);
            //oModel.submitChanges();
        },
        onOpenDialog: function (oEvent) {
            if (!this.paramDialog) {
                Fragment.load({
                    id: "ParameterInput",
                    name: "com.atg.otc.warrantycert.ext.fragment.Input",
                    type: "XML",
                    controller: this
                }).then(oDialog => {
                    //Fragment.byId("ParameterInput","SmartForm").bindElement({ path: "/SFormInput('1')"});
                    //this.settBindingContext();
                    this.paramDialog = oDialog;
                    this.getView().addDependent(oDialog);
                    this.paramDialog.open();
                });
            } else {
                //this.settBindingContext();
                this.paramDialog.open();
            }
            //var sModdel = new JSONModel({ userInput: { version: 'xx'} });
            //this.getView().setModel(sModdel, "data");

        },

        bindModelContext: function (oEvent) {
            var sModdel = new JSONModel({ userInput: { version: '' } });
            oEvent.getSource().setModel(sModdel, "data");
        },

        createWCert: function (oEvent) {
            const oModel = this.getView().getModel(),
                vModel = this.paramDialog.getModel("data"),
                userInput = vModel.getProperty("/userInput");



            // var header = {
            //     Version: "", WcertNo: "", to_item: {}
            // };

            // var oData = {
            //     d: header
            // }

            // var aitem = [];
            // this.delDocs.forEach((DelDoc) => {
            //     aitem.push({ Version: "", WcertNo: "", DelNo: DelDoc, Item: "" });
            // })

            // oData.d.to_item = {
            //     results: aitem
            // }

            // oModel.create("/Z_C_OTC_WAR_CERT_VERS", oData, {
            //     success: (res, oData) => {

            //     },
            //     error: (res, oData) => {

            //     }
            // }

            if(!this.deliveryIds){
                this.deliveryIds = "";
            }
            var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                "WCertNo": "",
                "DeliveryList": this.deliveryIds,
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
                },
                (oError) => {
                    //BusyIndicator.hide();
                    MessageBox.error(
                        this._getErrorMessageFromOdataError(oError), {
                        icon: MessageBox.Icon.Error,
                        title: "Error",
                    }
                    );
                    //MessageBox.error(oError[0].error.response.responseText);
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
            var oMultiInput = Fragment.byId("ParameterInput", "MultiInput");
            if(oMultiInput.getTokens()){
                oMultiInput.getTokens().forEach((e)=>{
                e.fireDelete();
            })
            }
           oEvent.getSource().getParent().close();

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


            var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                "WCertNo": "xxx",
                "DeliveryList": this.deliveryIds,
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
                        title: "Error",
                    }
                    );
                    //MessageBox.error(oError[0].error.response.responseText);
                });
        },


        _getErrorMessageFromOdataError: function (aError) {
            return JSON.parse(aError[0].error.response.responseText).error.message.value
        },

        getVersion: function (oEvent) {
            this.delDocs = [];
            this.deliveryIds = "";
            var isGetVersion = false;

            const oModel = this.getView().getModel();
            var sModdel = oEvent.getSource().getModel("data")
            oEvent.getParameters().addedTokens.forEach((e, i) => {
                if (e.getKey().includes('range')) {
                    if (e.getText().includes('=')) {
                        var DelNo = e.getText().slice(1);
                        this.delDocs.push(DelNo);
                        this.deliveryIds += DelNo + " , ";
                        isGetVersion = true;
                    }
                    else if (e.getText().includes('...')) {
                        const arrBetween = e.getText().split("...");
                        var oFilter = new Filter({
                            path: 'DeliveryDocument', // Field to filter
                            operator: FilterOperator.BT,
                            value1: arrBetween[0].trim(), // Start date
                            value2: arrBetween[1].trim()  // End date
                        });

                        this.getView().getModel().read('/Z_I_OTC_Wcert_DelDocVH', {
                            filters: [oFilter],
                            success: (oData) => {
                                // Process the filtered data
                                //console.log(oData);
                                this.deliveryIds = '';
                                if (oData.results) {
                                    oData.results.forEach((e, i) => {
                                        this.delDocs.push(e.DeliveryDocument);
                                        this.deliveryIds += e.DeliveryDocument + " , ";
                                    });
                                    var header = {
                                        Version: "GET", WcertNo: "", to_item: {}
                                    };

                                    var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                                        "WCertNo": "",
                                        "DeliveryList": this.deliveryIds,
                                        "Version": 'GET'
                                    });
                                    oPromise.then(
                                        (aResponse, oData) => {
                                            // perform further manipulation based on data
                                            aResponse.forEach((e) => {
                                                if (e.response.data) {
                                                    sModdel.setProperty("/userInput/version", e.response.data.Version);
                                                }

                                            });
                                        },
                                        (oError) => {
                                            //BusyIndicator.hide();
                                            MessageBox.error(
                                                this._getErrorMessageFromOdataError(oError), {
                                                icon: MessageBox.Icon.Error,
                                                title: "Error",
                                            }
                                            );
                                          sModdel.setProperty("/userInput/version", "");

                                            //MessageBox.error(oError[0].error.response.responseText);
                                        });

                                }


                            },
                            error: (oError) => {
                                // Handle errors
                                console.error(oError);
                            }
                        });
                        return;

                    }
                    else {
                    };


                }
                else {
                    this.delDocs.push(e.getText());
                    this.deliveryIds += e.getText() + " , ";
                    isGetVersion = true;

                }


            });
            if (isGetVersion) {
                var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
                    "WCertNo": "",
                    "DeliveryList": this.deliveryIds,
                    "Version": 'GET'
                });
                oPromise.then(
                    (aResponse, oData) => {
                        // perform further manipulation based on data
                        aResponse.forEach((e) => {
                            if (e.response.data) {
                                sModdel.setProperty("/userInput/version", e.response.data.Version);
                            }

                        });
                    },
                    (oError) => {
                        //BusyIndicator.hide();
                        MessageBox.error(
                            this._getErrorMessageFromOdataError(oError), {
                            icon: MessageBox.Icon.Error,
                            title: "Error",
                        }
                        );
                        sModdel.setProperty("/userInput/version", "");
                        //MessageBox.error(oError[0].error.response.responseText);
                    });
            }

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