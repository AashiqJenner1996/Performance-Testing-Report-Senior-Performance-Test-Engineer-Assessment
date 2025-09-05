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

    var data = {"OkPercent": 99.8498055518305, "KoPercent": 0.15019444816950517};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9982834920209199, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9920494699646644, 500, 1500, "Get Booking Details - GET /booking/*"], "isController": false}, {"data": [0.9970422951789412, 500, 1500, "Delete my Booking  "], "isController": false}, {"data": [0.9970422951789412, 500, 1500, "Update my Booking Details "], "isController": false}, {"data": [1.0, 500, 1500, "Debug Sampler"], "isController": false}, {"data": [0.9994093325457767, 500, 1500, "Get My Booking Details - GET /booking/*"], "isController": false}, {"data": [0.9992649220817407, 500, 1500, "Get All Bookings - GET /booking"], "isController": false}, {"data": [0.9964559952746603, 500, 1500, "Create My Booking - POST /booking"], "isController": false}, {"data": [0.9998529844163482, 500, 1500, "Health Check - GET /ping"], "isController": false}, {"data": [1.0, 500, 1500, "Create Auth Token - POST /auth"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 37285, 56, 0.15019444816950517, 89.64194716373785, 0, 6094, 94.0, 102.0, 281.0, 332.0, 31.069228089882024, 191.88978458769216, 5.365888940790143], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Get Booking Details - GET /booking/*", 3396, 27, 0.7950530035335689, 116.68757361601872, 92, 6094, 95.0, 99.0, 110.0, 290.0599999999995, 2.8326178109602957, 2.487940547764559, 0.5524074892442266], "isController": false}, {"data": ["Delete my Booking  ", 3381, 10, 0.29577048210588586, 98.14315291333908, 92, 422, 96.0, 102.0, 105.0, 119.17999999999984, 2.829660465851999, 2.068010811619183, 0.6988995167670564], "isController": false}, {"data": ["Update my Booking Details ", 3381, 10, 0.29577048210588586, 112.03046435965659, 93, 6093, 97.0, 104.0, 113.0, 293.0, 2.829650992972322, 2.5261512627244325, 0.8508803846852359], "isController": false}, {"data": ["Debug Sampler", 10167, 0, 0.0, 0.03678567915806039, 0, 13, 0.0, 0.0, 0.0, 1.0, 8.479007638362443, 3.743152817704255, 0.0], "isController": false}, {"data": ["Get My Booking Details - GET /booking/*", 3386, 2, 0.05906674542232723, 98.06733608978145, 92, 6094, 95.0, 99.0, 101.0, 115.0, 2.82953986133082, 2.5122425936626995, 0.5524192680717429], "isController": false}, {"data": ["Get All Bookings - GET /booking", 3401, 1, 0.029403116730373418, 255.01558365186713, 93, 6094, 285.0, 395.0, 399.0, 412.98, 2.835024261505772, 171.86417478526837, 0.3792952381116121], "isController": false}, {"data": ["Create My Booking - POST /booking", 3386, 6, 0.1772002362669817, 114.61075014766699, 92, 6093, 94.0, 101.0, 113.0, 290.0, 2.8295374968036087, 2.592702757493344, 1.2738445176039683], "isController": false}, {"data": ["Health Check - GET /ping", 3401, 0, 0.0, 96.34225227874123, 91, 508, 93.0, 96.0, 97.0, 130.96000000000004, 2.834700535267475, 2.0715839959754923, 0.37094714035726734], "isController": false}, {"data": ["Create Auth Token - POST /auth", 3386, 0, 0.0, 94.49556999409322, 91, 312, 94.0, 95.30000000000018, 97.0, 104.0, 2.82953986133082, 2.1311578111929776, 0.7018585202910431], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}, {"data": ["The operation lasted too long: It took 4,284 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}, {"data": ["503/Service Unavailable", 3, 5.357142857142857, 0.008046131151937776], "isController": false}, {"data": ["The operation lasted too long: It took 4,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}, {"data": ["The operation lasted too long: It took 4,096 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}, {"data": ["The operation lasted too long: It took 5,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}, {"data": ["405/Method Not Allowed", 4, 7.142857142857143, 0.01072817486925037], "isController": false}, {"data": ["403/Forbidden", 14, 25.0, 0.03754861204237629], "isController": false}, {"data": ["404/Not Found", 29, 51.785714285714285, 0.07777926780206518], "isController": false}, {"data": ["Assertion failed", 1, 1.7857142857142858, 0.0026820437173125924], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 37285, 56, "404/Not Found", 29, "403/Forbidden", 14, "405/Method Not Allowed", 4, "503/Service Unavailable", 3, "The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["Get Booking Details - GET /booking/*", 3396, 27, "404/Not Found", 27, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Delete my Booking  ", 3381, 10, "403/Forbidden", 8, "405/Method Not Allowed", 2, "", "", "", "", "", ""], "isController": false}, {"data": ["Update my Booking Details ", 3381, 10, "403/Forbidden", 6, "503/Service Unavailable", 2, "405/Method Not Allowed", 2, "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["Get My Booking Details - GET /booking/*", 3386, 2, "404/Not Found", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get All Bookings - GET /booking", 3401, 1, "Assertion failed", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Create My Booking - POST /booking", 3386, 6, "The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "The operation lasted too long: It took 4,284 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "503/Service Unavailable", 1, "The operation lasted too long: It took 4,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, "The operation lasted too long: It took 4,096 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
