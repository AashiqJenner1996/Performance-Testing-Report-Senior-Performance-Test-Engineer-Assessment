/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 44.45030090862605, "KoPercent": 55.54969909137395};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.42240490894072297, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Debug Sampler"], "isController": false}, {"data": [0.0, 500, 1500, "Get Booking Details Non-Existant - GET /booking/*"], "isController": false}, {"data": [0.0, 500, 1500, "Delete Someones Booking  "], "isController": false}, {"data": [0.8006434278441632, 500, 1500, "Get All Bookings Failure Setup - GET /booking"], "isController": false}, {"data": [0.0, 500, 1500, "Update my Booking Details Invalid Data"], "isController": false}, {"data": [0.9988340046639813, 500, 1500, "Health Check - GET /ping"], "isController": false}, {"data": [0.9996456413890857, 500, 1500, "Create Auth Token - POST /auth"], "isController": false}, {"data": [0.0, 500, 1500, "Create My Booking Invalid Data - POST /booking"], "isController": false}, {"data": [0.0, 500, 1500, "Create My Booking Missing Data - POST /booking"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 127115, 70612, 55.54969909137395, 222.34785037170906, 0, 6304, 161.0, 409.90000000000146, 529.9500000000007, 667.0, 211.6840468014668, 4368.126308753189, 44.41306540427548], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Debug Sampler", 14131, 0, 0.0, 0.0430259712688418, 0, 1, 0.0, 0.0, 0.0, 1.0, 23.58012001148052, 11.225932025685996, 0.0], "isController": false}, {"data": ["Get Booking Details Non-Existant - GET /booking/*", 14131, 14131, 100.0, 295.25221145000467, 93, 6114, 229.0, 610.0, 734.0, 917.0, 23.56663147765498, 17.315059190189938, 4.614201176601308], "isController": false}, {"data": ["Delete Someones Booking  ", 14101, 14101, 100.0, 1.4183391248847574E-4, 0, 1, 0.0, 0.0, 0.0, 0.0, 23.54553985593155, 27.799372740059813, 0.0], "isController": false}, {"data": ["Get All Bookings Failure Setup - GET /booking", 14143, 11, 0.07777699215159443, 481.12458460015336, 94, 6106, 349.0, 1035.0, 1178.7999999999993, 1414.239999999998, 23.56742453025122, 4215.8086544422, 3.153063633441814], "isController": false}, {"data": ["Update my Booking Details Invalid Data", 14110, 14110, 100.0, 458.13940467753247, 93, 2114, 341.0, 1091.0, 1306.0, 1596.8899999999994, 23.54692446460368, 20.888589884877067, 6.654982316338995], "isController": false}, {"data": ["Health Check - GET /ping", 14151, 16, 0.11306621440180906, 112.40265705603856, 92, 6285, 101.0, 116.0, 123.0, 298.0, 23.581109116995698, 17.23047240174121, 3.0858092008568585], "isController": false}, {"data": ["Create Auth Token - POST /auth", 14110, 5, 0.03543586109142452, 107.41197732104851, 92, 6099, 102.0, 117.0, 124.0, 144.0, 23.554235672564406, 17.742102364208414, 5.842554551593124], "isController": false}, {"data": ["Create My Booking Invalid Data - POST /booking", 14123, 14123, 100.0, 269.5291368689382, 92, 6095, 194.0, 584.0, 701.0, 883.0, 23.55733625124267, 21.553397149221208, 10.559391932930064], "isController": false}, {"data": ["Create My Booking Missing Data - POST /booking", 14115, 14115, 100.0, 276.9594757350332, 92, 6304, 214.0, 587.0, 700.0, 886.0, 23.548352115848214, 21.56771936858218, 10.578361302041191], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 4,102 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,100 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, 0.004248569648218433, 0.0023600676552727844], "isController": false}, {"data": ["The operation lasted too long: It took 6,104 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,111 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,110 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,107 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, 0.004248569648218433, 0.0023600676552727844], "isController": false}, {"data": ["The operation lasted too long: It took 6,106 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,285 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["Test failed: code expected to contain /400/", 42295, 59.89775109046621, 33.27302049325414], "isController": false}, {"data": ["403/Forbidden", 5, 0.007080949413697388, 0.003933446092121307], "isController": false}, {"data": ["404/Not Found", 14126, 20.005098283577862, 11.112771899461118], "isController": false}, {"data": ["Assertion failed", 5, 0.007080949413697388, 0.003933446092121307], "isController": false}, {"data": ["The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,120 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["503/Service Unavailable", 55, 0.07789044355067128, 0.043267907013334383], "isController": false}, {"data": ["Non HTTP response code: java.net.URISyntaxException/Non HTTP response message: Illegal character in path at index 46: https://restful-booker.herokuapp.com/booking/${bookingid}", 14101, 19.969693536509375, 11.093104669000512], "isController": false}, {"data": ["The operation lasted too long: It took 6,098 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,103 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.0028323797654789553, 0.001573378436848523], "isController": false}, {"data": ["The operation lasted too long: It took 6,105 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,110 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.0014161898827394776, 7.866892184242615E-4], "isController": false}, {"data": ["405/Method Not Allowed", 6, 0.008497139296436865, 0.004720135310545569], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 127115, 70612, "Test failed: code expected to contain /400/", 42295, "404/Not Found", 14126, "Non HTTP response code: java.net.URISyntaxException/Non HTTP response message: Illegal character in path at index 46: https://restful-booker.herokuapp.com/booking/${bookingid}", 14101, "503/Service Unavailable", 55, "405/Method Not Allowed", 6], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["Get Booking Details Non-Existant - GET /booking/*", 14131, 14131, "404/Not Found", 14126, "503/Service Unavailable", 5, "", "", "", "", "", ""], "isController": false}, {"data": ["Delete Someones Booking  ", 14101, 14101, "Non HTTP response code: java.net.URISyntaxException/Non HTTP response message: Illegal character in path at index 46: https://restful-booker.herokuapp.com/booking/${bookingid}", 14101, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get All Bookings Failure Setup - GET /booking", 14143, 11, "503/Service Unavailable", 6, "Assertion failed", 5, "", "", "", "", "", ""], "isController": false}, {"data": ["Update my Booking Details Invalid Data", 14110, 14110, "Test failed: code expected to contain /400/", 14084, "503/Service Unavailable", 15, "405/Method Not Allowed", 6, "403/Forbidden", 5, "", ""], "isController": false}, {"data": ["Health Check - GET /ping", 14151, 16, "The operation lasted too long: It took 6,100 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, "The operation lasted too long: It took 6,107 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, "The operation lasted too long: It took 6,103 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, "503/Service Unavailable", 1, "The operation lasted too long: It took 6,104 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1], "isController": false}, {"data": ["Create Auth Token - POST /auth", 14110, 5, "503/Service Unavailable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Create My Booking Invalid Data - POST /booking", 14123, 14123, "Test failed: code expected to contain /400/", 14110, "503/Service Unavailable", 12, "The operation lasted too long: It took 4,120 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "", "", "", ""], "isController": false}, {"data": ["Create My Booking Missing Data - POST /booking", 14115, 14115, "Test failed: code expected to contain /400/", 14101, "503/Service Unavailable", 11, "The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "The operation lasted too long: It took 4,102 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "The operation lasted too long: It took 4,110 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
