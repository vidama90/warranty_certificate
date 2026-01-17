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

            //const oCurrentFileUploader = Fragment.byId("ParameterInput", "attachmentComponentContainer").getComponent();
            //var oForm = Fragment.byId("PCInputFrag", "SmartForm");

            // if (oCurrentFileUploader === null) {
            //     // Create Object Key
            //     const sObjKey = '';// this._generateUniqueObjectKey();
            //     //this._storeTempKeyInModel(sObjKey);

            //     // Create Upload Component
            //     const oPromise = this.getOwnerComponent().createComponent({
            //         usage: "attachmentReuseComponent",
            //         settings: {
            //             mode: "I",
            //             objectKey: '0000000003450000159800010',
            //             objectType: 'ZDEMOPCOBJ'
            //         }
            //     });

            //     // Set upload component
            //     oPromise.then(function (attachmentComponent) {
            //         const oAttrList = attachmentComponent.getAttributes();
            //         const oUpdatedAttrList = this._prepareAttrList(oAttrList);
            //         ;

            //         attachmentComponent.setAttributes(oUpdatedAttrList);
            //         Fragment.byId("ParameterInput", "attachmentComponentContainer").setComponent(attachmentComponent);

            //         // Update counter for uploading files
            //         attachmentComponent
            //             .page
            //             .getController()
            //             .getUploadCollectionControl()
            //             .attachBeforeUploadStarts(
            //                 function (oEvent) {
            //                     //that.fileUploadBusyCounter++;
            //                 }
            //             );
            //     }.bind(this));
            // }
        },
        _prepareAttrList: function (oList) {
            // Determine visible attributes
            const aVisibleAttributes = [
                'UPLOADEDBY',
                'UPLOADEDON',
                'FILESIZE',
                'ENABLELINK',
                'ATTACHMENTSTATUS',
                'ATTACHMENTTITLE',
                'DIRDETAILS',
                'SOURCE'
            ];

            // Determine visible actions
            const aVisibleActions = ['DELETE', 'ADD'];

            // Set visible attributes
            Object.keys(oList._VisibleAttributes).forEach((sAttribute) => {
                oList._VisibleAttributes[sAttribute] = aVisibleAttributes.includes(sAttribute);
            });

            // Set visible actions
            Object.keys(oList._VisibleActions).forEach((sAction) => {
                oList._VisibleActions[sAction] = aVisibleActions.includes(sAction);
            });

            return oList;
        },

        bindModelContext: function (oEvent) {
            var sModdel = new JSONModel({ userInput: { version: '' } });
            oEvent.getSource().setModel(sModdel, "data");
        },

        createWCert: function (oEvent) {
            const oModel = this.getView().getModel(),
                vModel = this.paramDialog.getModel("data"),
                userInput = vModel.getProperty("/userInput");

            if (!this.delDocs) {
                MessageBox.error(
                    "Enter a Delivery document", {
                    icon: MessageBox.Icon.Error,
                    title: "Error",
                }
                );
                return
            }

            this._callODataCreate();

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
            // });

            // if (!this.deliveryIds) {
            //     this.deliveryIds = "";
            // }
            // var oPromise = this.extensionAPI.invokeActions("/CreateWarrantyCertficate", null, {
            //     "WCertNo": "",
            //     "DeliveryList": this.deliveryIds,
            //     "Version": ''
            // });
            // oPromise.then(
            //     (aResponse, oData) => {
            //         // perform further manipulation based on data
            //         aResponse.forEach((e) => {
            //             if (e.response.data) {
            //                 vModel.setProperty("/userInput/version", e.response.data.Version);
            //                 oData = e.response.data;
            //             }

            //         });
            //         if (oData) {
            //             var oNavCtrl = this.extensionAPI.getNavigationController();
            //             var oBindingCtx = this.getView().getBindingContext();
            //             var sPath = "/Z_C_OTC_WAR_CERT_VERS(WcertNo='" + oData.WcertNo + "',Version='" + oData.Version + "')";
            //             var context = new Context(oBindingCtx, sPath);
            //             oNavCtrl.navigateInternal(context);
            //         }
            //     },
            //     (oError) => {
            //         //BusyIndicator.hide();
            //         MessageBox.error(
            //             this._getErrorMessageFromOdataError(oError), {
            //             icon: MessageBox.Icon.Error,
            //             title: "Error",
            //         }
            //         );
            //         //MessageBox.error(oError[0].error.response.responseText);
            //     });


        },

        _callODataCreate(version) {
            var sModdel = this.paramDialog.getModel("data");
            var oModel = this.getView().getModel();


            var header = {
                GetVersion: version, WcertNo: "", to_item: {}
            };

            var oData = {
                d: header
            }

            var aitem = [];
            this.delDocs.forEach((DelDoc) => {
                aitem.push({ Version_2: version, WcertNo: "", DelNo_2: DelDoc, Item: "" });
            })

            oData.d.to_item = {
                results: aitem
            }

            oModel.create("/Z_C_OTC_WAR_CERT_VERS", oData, {
                success: (oData, response) => {
                    var obj = this._getSapMessage(response);

                    if (obj.severity) {
                        if (obj.severity == 'error') {
                            sModdel.setProperty("/userInput/version", '');
                            MessageBox.error(
                                obj.message, {
                                icon: MessageBox.Icon.Error,
                                title: "Error",
                            }
                            );
                            sModdel.setProperty("/userInput/version", "");
                        };
                        if (obj.severity == 'info') {
                            sModdel.setProperty("/userInput/version", obj.message);
                        }
                        if (obj.severity == 'success') {
                            var oNavCtrl = this.extensionAPI.getNavigationController();
                            var oBindingCtx = this.getView().getBindingContext();
                            var sPath = "/Z_C_OTC_WAR_CERT_VERS(WcertNo='" + oData.WcertNo + "',Version='" + oData.Version + "')";
                            var context = new Context(oBindingCtx, sPath);

                            var oMultiInput = Fragment.byId("ParameterInput", "MultiInput");
                            if (oMultiInput.getTokens()) {
                                oMultiInput.getTokens().forEach((e) => {
                                    e.fireDelete();
                                })
                            }
                            oNavCtrl.navigateInternal(context);
                        }
                    }

                },
                error: (oError, oData) => {
                    MessageBox.error(
                        this._getErrorMessageFromOdataError(oError), {
                        icon: MessageBox.Icon.Error,
                        title: "Error",
                    }
                    );
                    sModdel.setProperty("/userInput/version", "");
                }
            });
        },

        _getSapMessage(response) {
            if (!response || !response.headers["sap-message"])
                return {};

            return JSON.parse(response.headers["sap-message"])
        },

        onCloseDialog: function (oEvent) {
            // this.getView().getModel(),
            //     vModel = this.paramDialog.getModel("data"),
            //     userInput = vModel.setProperty("/userInput/","");
            var oMultiInput = Fragment.byId("ParameterInput", "MultiInput");
            if (oMultiInput.getTokens()) {
                oMultiInput.getTokens().forEach((e) => {
                    e.fireDelete();
                })
            }
            oEvent.getSource().getParent().close();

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

        _getODataRead() {

        },

        getVersion: function (oEvent) {

            if (!this.delDocs)
                this.delDocs = [];

            this.deliveryIds = "";
            var isGetVersion = false;

            const oModel = this.getView().getModel();
            var sModdel = oEvent.getSource().getModel("data");


            oEvent.getParameters().removedTokens.forEach((e, i) => {

                const index = this.delDocs.indexOf(e.getText());

                if (index > -1) {
                    this.delDocs.splice(index, 1);
                    
                }
                if(this.delDocs.length)
                    isGetVersion = true;
            });

            oEvent.getParameters().addedTokens.forEach((e, i) => {
                if (e.getKey().includes('range')) {
                    if (e.getText().includes('=')) {
                        this.delDocs = [];
                        var DelNo = e.getText().slice(1);
                        this.delDocs.push(DelNo);
                        this.deliveryIds += DelNo + " , ";
                        isGetVersion = true;
                    }
                    else if (e.getText().includes('...')) {
                        this.delDocs = [];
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
                                if (oData.results) {
                                    oData.results.forEach((e, i) => {
                                        this.delDocs.push(e.DeliveryDocument);
                                        this.deliveryIds += e.DeliveryDocument + " , ";
                                    });
                                    this._callODataCreate("GET");

                                }
                               


                            },
                            error: (oError) => {
                                // Handle errors
                                //console.error(oError);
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

                this._callODataCreate("GET");
                
            }

        }
    };
});