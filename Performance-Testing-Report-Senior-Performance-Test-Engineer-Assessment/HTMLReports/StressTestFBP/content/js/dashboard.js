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

    var data = {"OkPercent": 99.1967573346003, "KoPercent": 0.8032426653996911};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.90110538662549, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.83627490849939, 500, 1500, "Get Booking Details - GET /booking/*"], "isController": false}, {"data": [0.7741776315789474, 500, 1500, "Delete my Booking  "], "isController": false}, {"data": [0.773923051627754, 500, 1500, "Update my Booking Details "], "isController": false}, {"data": [0.9987746099174905, 500, 1500, "Debug Sampler"], "isController": false}, {"data": [0.8651689990997626, 500, 1500, "Get My Booking Details - GET /booking/*"], "isController": false}, {"data": [0.8069387094162416, 500, 1500, "Get All Bookings - GET /booking"], "isController": false}, {"data": [0.8632978723404255, 500, 1500, "Create My Booking - POST /booking"], "isController": false}, {"data": [0.9963577498988264, 500, 1500, "Health Check - GET /ping"], "isController": false}, {"data": [0.9983629368912171, 500, 1500, "Create Auth Token - POST /auth"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 134704, 1082, 0.8032426653996911, 291.7850991804234, 0, 9748, 95.0, 199.0, 288.0, 295.0, 224.43671722313212, 2014.441301536542, 38.76257231860653], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Get Booking Details - GET /booking/*", 12295, 396, 3.2208214721431476, 378.85961773078503, 92, 6491, 97.0, 1158.3999999999996, 1364.0, 3097.039999999999, 20.5314634867251, 18.266162748064165, 4.009012664861222], "isController": false}, {"data": ["Delete my Booking  ", 12160, 142, 1.167763157894737, 642.7167763157928, 92, 9748, 97.0, 2207.0, 2567.0, 5946.729999999996, 20.402513401733206, 14.95084982508536, 5.048313877400357], "isController": false}, {"data": ["Update my Booking Details ", 12164, 95, 0.7809930943768497, 652.764797763891, 92, 9584, 98.0, 2219.0, 2551.75, 5957.200000000004, 20.40600638484547, 18.232942299643177, 6.145208000265056], "isController": false}, {"data": ["Debug Sampler", 36723, 45, 0.12253900825095988, 0.04149987746099195, 0, 16, 0.0, 0.0, 0.0, 1.0, 61.29827554261735, 27.49747512934265, 0.0], "isController": false}, {"data": ["Get My Booking Details - GET /booking/*", 12219, 47, 0.38464686144529014, 370.8400851133485, 92, 7255, 96.0, 1153.0, 1341.0, 3091.5999999999985, 20.416824706713875, 18.132349188544424, 3.9953123329092013], "isController": false}, {"data": ["Get All Bookings - GET /booking", 12351, 143, 1.1578009877742692, 553.259169298035, 93, 7022, 198.0, 1550.800000000001, 1736.0, 3073.359999999997, 20.592859608083753, 1869.9714287437414, 2.755099381159643], "isController": false}, {"data": ["Create My Booking - POST /booking", 12220, 149, 1.2193126022913257, 384.7104746317523, 92, 6856, 97.0, 1153.0, 1360.949999999999, 3094.0, 20.41460696869816, 18.724562334193966, 9.190560363837745], "isController": false}, {"data": ["Health Check - GET /ping", 12355, 45, 0.3642250101173614, 123.07446377984664, 91, 6291, 95.0, 106.0, 116.0, 393.0, 20.587411934866793, 15.043858709304244, 2.694055858664209], "isController": false}, {"data": ["Create Auth Token - POST /auth", 12217, 20, 0.16370631087828436, 106.6549889498237, 92, 6098, 95.0, 103.0, 109.0, 126.0, 20.415154371118998, 15.385751750314991, 5.0639152443986575], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 3,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 3,433 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,589 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,091 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,096 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 3,585 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,749 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,285 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["403/Forbidden", 81, 7.486136783733826, 0.060131844637130304], "isController": false}, {"data": ["The operation lasted too long: It took 3,363 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,817 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["503/Service Unavailable", 186, 17.190388170055453, 0.1380805321297066], "isController": false}, {"data": ["The operation lasted too long: It took 3,103 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,105 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,373 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 4,099 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 3,039 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,315 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,102 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, 0.27726432532347506, 0.002227105356930752], "isController": false}, {"data": ["The operation lasted too long: It took 5,807 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,119 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,234 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 4, 0.36968576709796674, 0.0029694738092410026], "isController": false}, {"data": ["The operation lasted too long: It took 3,067 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,047 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,012 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 6,396 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,629 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,730 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,100 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,109 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,604 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,293 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,360 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,830 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,335 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 5,291 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,099 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,102 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,638 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,007 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,646 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,200 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,793 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,108 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 3,449 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,732 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,286 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,595 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,317 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,020 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 3,501 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,675 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,807 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,348 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,015 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,539 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,532 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 4, 0.36968576709796674, 0.0029694738092410026], "isController": false}, {"data": ["The operation lasted too long: It took 3,231 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,681 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,003 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,354 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,073 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,436 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 6,097 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 4, 0.36968576709796674, 0.0029694738092410026], "isController": false}, {"data": ["The operation lasted too long: It took 3,141 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,152 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,838 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,339 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,152 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,619 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,155 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,842 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,878 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,226 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,438 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 6,101 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,291 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,620 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,192 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,183 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,825 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,991 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,930 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,615 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,098 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,269 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,573 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,723 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["Assertion failed", 128, 11.829944547134936, 0.09502316189571208], "isController": false}, {"data": ["The operation lasted too long: It took 5,856 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,097 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 6,283 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,088 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,112 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,971 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,013 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,297 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,100 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,734 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,604 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,742 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,096 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, 0.27726432532347506, 0.002227105356930752], "isController": false}, {"data": ["404/Not Found", 398, 36.78373382624769, 0.29546264401947975], "isController": false}, {"data": ["The operation lasted too long: It took 3,054 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,678 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,184 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, 0.46210720887245843, 0.0037118422615512532], "isController": false}, {"data": ["The operation lasted too long: It took 6,406 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,538 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,283 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,276 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,599 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, 0.18484288354898337, 0.0014847369046205013], "isController": false}, {"data": ["The operation lasted too long: It took 3,509 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,735 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,170 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,856 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,340 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,063 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,799 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,610 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,291 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,698 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,812 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,285 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,300 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,434 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 6,098 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, 0.27726432532347506, 0.002227105356930752], "isController": false}, {"data": ["Test failed: text expected to contain /bookingId=\\\\s*\\\\d+/", 45, 4.1589648798521255, 0.033406580353961275], "isController": false}, {"data": ["405/Method Not Allowed", 68, 6.284658040665434, 0.05048105475709704], "isController": false}, {"data": ["The operation lasted too long: It took 5,648 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 5,123 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,026 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1, 0.09242144177449169, 7.423684523102506E-4], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 134704, 1082, "404/Not Found", 398, "503/Service Unavailable", 186, "Assertion failed", 128, "403/Forbidden", 81, "405/Method Not Allowed", 68], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["Get Booking Details - GET /booking/*", 12295, 396, "404/Not Found", 371, "503/Service Unavailable", 25, "", "", "", "", "", ""], "isController": false}, {"data": ["Delete my Booking  ", 12160, 142, "403/Forbidden", 63, "503/Service Unavailable", 45, "405/Method Not Allowed", 34, "", "", "", ""], "isController": false}, {"data": ["Update my Booking Details ", 12164, 95, "503/Service Unavailable", 43, "405/Method Not Allowed", 34, "403/Forbidden", 18, "", "", "", ""], "isController": false}, {"data": ["Debug Sampler", 36723, 45, "Test failed: text expected to contain /bookingId=\\\\s*\\\\d+/", 45, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get My Booking Details - GET /booking/*", 12219, 47, "404/Not Found", 27, "503/Service Unavailable", 20, "", "", "", "", "", ""], "isController": false}, {"data": ["Get All Bookings - GET /booking", 12351, 143, "Assertion failed", 128, "503/Service Unavailable", 15, "", "", "", "", "", ""], "isController": false}, {"data": ["Create My Booking - POST /booking", 12220, 149, "503/Service Unavailable", 25, "The operation lasted too long: It took 3,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, "The operation lasted too long: It took 4,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3, "The operation lasted too long: It took 3,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, "The operation lasted too long: It took 3,373 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2], "isController": false}, {"data": ["Health Check - GET /ping", 12355, 45, "The operation lasted too long: It took 6,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, "The operation lasted too long: It took 4,099 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 5, "The operation lasted too long: It took 6,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 4, "The operation lasted too long: It took 6,097 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 4, "The operation lasted too long: It took 6,102 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 3], "isController": false}, {"data": ["Create Auth Token - POST /auth", 12217, 20, "503/Service Unavailable", 13, "The operation lasted too long: It took 4,095 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, "The operation lasted too long: It took 4,097 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, "The operation lasted too long: It took 4,096 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 2, "The operation lasted too long: It took 4,094 milliseconds, but should not have lasted longer than 3,000 milliseconds.", 1], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
