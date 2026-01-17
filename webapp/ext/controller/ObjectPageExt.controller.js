sap.ui.define([
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/PDFViewer",
    "sap/ui/core/BusyIndicator",
    "sap/ui/core/format/DateFormat"
], function (MessageToast, MessageBox, PDFViewer, BusyIndicator, DateFormat) {
    'use strict';

    return {
        onClickPrintPreview: function (oEvent) {
            this._printPDF();
        },

        _printPDF: async function () {
            var opdfViewer = new PDFViewer();
            this.getView().addDependent(opdfViewer);
            BusyIndicator.show();


            var vPDF = await this._getPDFData();
            let base64EncodedPDF = vPDF.results[0].FileStream;

            let decodedPdfContent = atob(base64EncodedPDF);
            let byteArray = new Uint8Array(decodedPdfContent.length);
            for (var i = 0; i < decodedPdfContent.length; i++) {
                byteArray[i] = decodedPdfContent.charCodeAt(i);
            }
            var blob = new Blob([byteArray.buffer], {
                type: 'application/pdf'
            });
            var pdfurl = URL.createObjectURL(blob);
            jQuery.sap.addUrlWhitelist("blob"); // register blob url as whitelist
            opdfViewer.setSource(pdfurl);
            opdfViewer.setVisible(true);

            opdfViewer.setTitle("Warranty_Certificate");
            //console.log('Reached to PDF')
            opdfViewer.open();

            BusyIndicator.hide();
        },
        _getPDFData: function () {
            let oModel = this.getView().getModel();
            let sPath = this.getView().getBindingContext().getPath();
            let obj = this.getView().getBindingContext().getObject();

            let orderId = obj.OrderID;

            return new Promise((resolve, reject) => {

                oModel.read(
                    "/PrintForm(WCertNo='" + obj.WcertNo +
                    "',Version='" + obj.Version +
                    "',WcertDate='" + DateFormat.getDateInstance({
                        pattern: "yyyyMMdd"
                    }).format(obj.WcertDate) +
                    "',ProjectName='" + encodeURIComponent(obj.ProjectName) +
                    "',Location='" + encodeURIComponent(obj.Location) +
                    "',Consultant='" + encodeURIComponent(obj.Consultant) +
                    "',MainContract='" + encodeURIComponent(obj.MainContract) +
                    "',SubContract='" + encodeURIComponent(obj.SubContract) +
                    "',OurRef='" + encodeURIComponent(obj.OurRef) +
                    "',RequiredText='" + encodeURIComponent(obj.RequiredText) +
                    "',WarrantyType='" + encodeURIComponent(obj.WarrantyType) +
                    "',WarrantySdate='" + DateFormat.getDateInstance({
                        pattern: "yyyyMMdd"
                    }).format(obj.WarrantySdate) +
                    "',WarrantyEdate='" + DateFormat.getDateInstance({
                        pattern: "yyyyMMdd"
                    }).format(obj.WarrantyEdate) +
                    "',WarrantyMonths='" + encodeURIComponent(obj.WarrantyMonths) +
                    "',AdditionalText='" + encodeURIComponent(obj.AdditionalText) +
                    "')/Set", {
                    success: (oData, oResponse) => {
                        resolve(oData);
                    },
                    error: oError => {
                        reject(oError);
                        BusyIndicator.hide();
                        MessageBox.error(oError.message, {
                            title: oError.statusText
                        });
                    }
                });
            })
        },

        _getErrorMessageFromOdataError: function (oError) {
            return JSON.parse(oError.responseText).error.message.value
        }
    };
});