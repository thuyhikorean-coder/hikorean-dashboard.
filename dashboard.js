// ===== KHÓA MẬT KHẨU (đơn giản, chạy phía trình duyệt) =====
// Đổi mật khẩu: tính SHA-256 của mật khẩu mới rồi thay vào PASS_HASH.
(function () {
    const PASS_HASH = '7865c9e78aa644856878ee704efbc0942fa8bdbd626784e0aece29ea45bbebac';
    const KEY = 'hk_dash_auth';
    try { if (sessionStorage.getItem(KEY) === PASS_HASH) return; } catch (e) {}

    function sha256Fallback(str) {
        const rr = (v, a) => (v >>> a) | (v << (32 - a));
        const bytes = unescape(encodeURIComponent(str));
        const K = [], H = [];
        let isPrime = {}, cnt = 0;
        for (let c = 2; cnt < 64; c++) {
            if (!isPrime[c]) {
                for (let i = 0; i < 313; i += c) isPrime[i] = c;
                H[cnt] = (Math.pow(c, .5) * 4294967296) | 0;
                K[cnt++] = (Math.pow(c, 1 / 3) * 4294967296) | 0;
            }
        }
        const h0 = H.slice(0, 8);
        const words = [];
        let m = bytes + '\x80';
        while (m.length % 64 - 56) m += '\x00';
        for (let i = 0; i < m.length; i++) {
            words[i >> 2] |= m.charCodeAt(i) << ((3 - i) % 4) * 8;
        }
        words[words.length] = (bytes.length * 8 / 4294967296) | 0;
        words[words.length] = (bytes.length * 8) | 0;
        let hash = h0;
        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const old = hash;
            hash = hash.slice(0, 8);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + K[i] +
                    (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
                const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash = [(t1 + t2) | 0].concat(hash);
                hash[4] = (hash[4] + t1) | 0;
                hash.length = 8;
            }
            for (let i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
        }
        let out = '';
        for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) {
            const b = (hash[i] >> (j * 8)) & 255;
            out += (b < 16 ? '0' : '') + b.toString(16);
        }
        return out;
    }

    async function sha256(str) {
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
            return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        }
        return sha256Fallback(str);
    }

    const overlay = document.createElement('div');
    overlay.id = 'hk-lock';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#FFF8E7;display:flex;align-items:center;justify-content:center;font-family:Inter,Arial,sans-serif;';
    overlay.innerHTML = '<form id="hk-lock-form" style="background:#fff;padding:28px 32px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.12);text-align:center;min-width:300px;border:1.5px solid rgba(212,175,55,.5);">' +
        '<div style="font-size:1.15rem;font-weight:900;color:#4E342E;margin-bottom:6px;">HIKOREAN DASHBOARD</div>' +
        '<div style="font-size:.85rem;color:#8D6E63;margin-bottom:16px;">Nhập mật khẩu để xem</div>' +
        '<input id="hk-lock-input" type="password" autocomplete="current-password" placeholder="Mật khẩu" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #D4AF37;border-radius:8px;font-size:1rem;outline:none;margin-bottom:10px;">' +
        '<div id="hk-lock-err" style="color:#C62828;font-size:.8rem;min-height:18px;margin-bottom:8px;"></div>' +
        '<button type="submit" style="width:100%;padding:10px;border:none;border-radius:8px;background:#D4AF37;color:#fff;font-weight:800;font-size:.95rem;cursor:pointer;">Vào xem</button></form>';
    document.body.appendChild(overlay);
    const input = overlay.querySelector('#hk-lock-input');
    setTimeout(() => input.focus(), 50);
    overlay.querySelector('#hk-lock-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const h = await sha256(input.value);
        if (h === PASS_HASH) {
            try { sessionStorage.setItem(KEY, PASS_HASH); } catch (e) {}
            overlay.remove();
        } else {
            overlay.querySelector('#hk-lock-err').textContent = 'Sai mật khẩu, thử lại nhé.';
            input.value = '';
            input.focus();
        }
    });
})();

const CONFIG = {
    SALE_REVENUE_URL: 'https://docs.google.com/spreadsheets/d/19XKkxjrQjs7zoeGMQFPyRhAORW5tD14FhvQP-Oj8Scw/gviz/tq?tqx=out:csv&gid=1757451089',
    MKT_ADS_URL: 'https://docs.google.com/spreadsheets/d/1VpBHpfY7foI6gLCCm62ABkXOYEMFlo_-/gviz/tq?tqx=out:csv&gid=394632649',
    QLCL_DAILY_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQY7qRLepn6kX8qNTuJqABTf5Xm7UBm6bPs89gSAZ6_fNbFfE6ULg8Jlxab5TD3oA/pub?gid=1405301812&single=true&output=csv',
    QLCL_OUTCOME_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQY7qRLepn6kX8qNTuJqABTf5Xm7UBm6bPs89gSAZ6_fNbFfE6ULg8Jlxab5TD3oA/pub?gid=531665888&single=true&output=csv',
    SALE_TRACKING_URL: 'https://docs.google.com/spreadsheets/d/19XKkxjrQjs7zoeGMQFPyRhAORW5tD14FhvQP-Oj8Scw/gviz/tq?tqx=out:csv&gid=11036957',
    UPSALE_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRzh_K2wpZTdnolPCRzYhVQxkq0B39c2zYRB4OLRsybc8LwAMFxsrCP98RRjbI--g/pub?gid=548776730&single=true&output=csv',
    SOCIAL_URL: 'https://docs.google.com/spreadsheets/d/1VpBHpfY7foI6gLCCm62ABkXOYEMFlo_-/gviz/tq?tqx=out:csv&gid=578202755',
    FEEDBACK_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTsv4tsHlXao_Awr8Xe1RI3tzGkL11KMJga_vlXv7_y8Nz6jwbfzoaoBUTbTk63TiUYz2shPpG0cEof/pub?gid=0&single=true&output=csv',
    TEACHER_COST_URL: 'https://docs.google.com/spreadsheets/d/1B95z7EC1sc7PVhxakfvebClDSu2yCGRyHwHtHw7xW-g/gviz/tq?tqx=out:csv&gid=0'
};

let CURRENT_RAW_DATA = null;

document.addEventListener('DOMContentLoaded', () => {
    console.clear();
    console.log("HIKOREAN DASHBOARD starting...");

    // Render immediately with pre-loaded data.js snapshot so UI is never blank
    try {
        initDashboard();
    } catch (e) {
        console.warn("Initial render warning:", e);
    }

    const selector = document.getElementById('monthSelector');
    if (selector) {
        selector.addEventListener('change', () => {
            if (CURRENT_RAW_DATA && CURRENT_RAW_DATA.SALE_REVENUE_URL) {
                processAllData(CURRENT_RAW_DATA);
                initDashboard();
            }
        });
    }

    fetchRealTimeData();
});

async function fetchRealTimeData() {
    console.log("Sync started...");
    const data = {};
    const fetchPromises = Object.entries(CONFIG).map(async ([key, url]) => {
        try {
            const response = await fetch(url + '&cb=' + new Date().getTime());
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            data[key] = await response.text();
            console.log(`Synced ${key} successfully.`);
        } catch (e) {
            console.error(`Failed to sync ${key}:`, e);
            data[key] = '';
        }
    });

    await Promise.all(fetchPromises);
    console.log("All sync promises finished.");
    CURRENT_RAW_DATA = data;

    try {
        if (data.SALE_REVENUE_URL) {
            processAllData(data);
        }
        initDashboard();
    } catch (err) {
        console.error("Critical error in data processing:", err);
        document.getElementById('lastUpdate').innerHTML = `<span style="color:red">Error: ${err.message}</span>`;
    }
}

function parseMoney(val) {
    if (!val) return 0;
    let clean = val.toString().trim().replace(/[^0-9,.]/g, '');
    if (clean.includes('.') && clean.includes(',')) return parseFloat(clean.replace(/\./g, '').replace(',', '.')) || 0;
    return parseFloat(clean.replace(/[.,]/g, (m, i, s) => (i === s.lastIndexOf(m) && s.length - i <= 3) ? '.' : '')) || 0;
}

function parseCSV(text) {
    if (!text) return [];
    const rows = [];
    let row = [];
    let col = "";
    let inQuote = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i+1];
        if (inQuote) {
            if (char === '"' && nextChar === '"') { col += '"'; i++; }
            else if (char === '"') { inQuote = false; }
            else { col += char; }
        } else {
            if (char === '"') { inQuote = true; }
            else if (char === ',') { row.push(col.trim()); col = ""; }
            else if (char === '\n' || char === '\r') {
                row.push(col.trim()); col = "";
                if (row.length > 1) rows.push(row);
                row = [];
                if (char === '\r' && nextChar === '\n') i++;
            }
            else { col += char; }
        }
    }
    if (col || row.length > 0) { row.push(col.trim()); if (row.length > 1) rows.push(row); }
    return rows;
}


function isFromTargetMonth(dateStr) {
    if (!dateStr) return false;
    const selector = document.getElementById('monthSelector');
    const selectedValue = selector ? selector.value : "12-2026";
    const [selM, selY] = selectedValue.split('-');

    // Robust parsing
    let m = "", y = "";
    if (dateStr.includes('/')) {
        const parts = dateStr.split(' ')[0].split('/');
        if (parts.length >= 3) {
            m = parts[1].padStart(2, '0');
            y = parts[2].trim().split(' ')[0];
        } else if (parts.length === 2) {
            m = parts[0].trim().padStart(2, '0');
            y = parts[1].trim().split(' ')[0];
        }
    } else if (dateStr.includes('-')) {
        const parts = dateStr.split(' ')[0].split('-');
        if (parts.length >= 3) {
            if (parts[0].length === 4) { // YYYY-MM-DD
                y = parts[0];
                m = parts[1].padStart(2, '0');
            } else { // DD-MM-YYYY
                y = parts[2];
                m = parts[1].padStart(2, '0');
            }
        } else if (parts.length === 2) {
            if (parts[0].length === 4) {
                y = parts[0].trim();
                m = parts[1].trim().padStart(2, '0');
            } else {
                m = parts[0].trim().padStart(2, '0');
                y = parts[1].trim();
            }
        }
    }

    if (m && y) {
        return m === selM && y === selY;
    }

    // Fallback to substring matching if format is unusual
    return dateStr.includes(`${selY}-${selM}`) || dateStr.includes(`${selM}-${selY}`) || dateStr.includes(`${selM}/${selY}`);
}

function standardizeDate(dateStr) {
    if (!dateStr) return '';
    const cleanDate = dateStr.toString().split(' ')[0];
    if (cleanDate.includes('/')) {
        const parts = cleanDate.split('/');
        if (parts.length >= 3) {
            let y = parts[2];
            if (y.length > 4) y = y.substring(0, 4); // Handle attached timestamps if split failed
            return `${y}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        }
    } else if (cleanDate.includes('-')) {
        const parts = cleanDate.split('-');
        if (parts[0].length === 4) return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
        if (parts[2].length === 4) return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    return cleanDate;
}

function processAllData(data) {
    // Structural Safety Check - Ensure all categories exist
    if (!window.DASHBOARD_DATA) window.DASHBOARD_DATA = {};
    const d = DASHBOARD_DATA;
    const selector = document.getElementById('monthSelector');
    const selectedMonth = selector ? selector.value : "11-2026";
    const [selM, selY] = selectedMonth.split('-');
    if (selectedMonth === "08-2026") {
        d.summary.revenueGoal = 420000000;
    } else if (selectedMonth === "10-2026") {
        d.summary.revenueGoal = 375000000;
    } else if (selectedMonth === "11-2026") {
        d.summary.revenueGoal = 400000000;
    } else if (selectedMonth === "12-2026") {
        // T12: 3 Sale 400tr + Trâm Upsale 50tr
        d.summary.revenueGoal = 450000000;
    } else {
        d.summary.revenueGoal = 300000000;
    }
    d.summary.mktTarget = (selectedMonth === "09-2026" || selectedMonth === "10-2026" || selectedMonth === "11-2026" || selectedMonth === "12-2026") ? 15 : 12;
    if (!d.financial) d.financial = {};
    if (!d.customer) d.customer = {};
    if (!d.process) d.process = {};
    if (!d.growth) d.growth = {};
    if (!d.okrs) d.okrs = [];

    // Reset temporary state
    window.FINAL_WEEK_STATS = {};

    const rowsSale = parseCSV(data.SALE_REVENUE_URL);
    const rowsMkt = parseCSV(data.MKT_ADS_URL);
    const rowsQlclD = parseCSV(data.QLCL_DAILY_URL);
    const rowsQlclO = parseCSV(data.QLCL_OUTCOME_URL);
    const rowsTrack = parseCSV(data.SALE_TRACKING_URL);
    const rowsUp = parseCSV(data.UPSALE_URL);
    const rowsSocial = parseCSV(data.SOCIAL_URL);
    const rowsFeedback = parseCSV(data.FEEDBACK_URL);
    const rowsTeacherCost = parseCSV(data.TEACHER_COST_URL);

    // Xử lý dữ liệu Feedback Thật từ Google Sheet
    d.feedbacks = [];
    if (rowsFeedback.length > 1) {
        console.log("Feedback data found: " + rowsFeedback.length + " rows.");
        rowsFeedback.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[0])) return;
            // Cột A: Thời gian, B: Tên, C: Lớp, D: Giáo viên, E..I (4..8): Điểm 1..5, J (9): Điểm TB
            if (row.length >= 9 && row[0]) {
                const dateRaw = row[0].split(' ')[0];
                const scores = [row[4], row[5], row[6], row[7], row[8]]
                    .map(v => parseFloat(v))
                    .filter(v => !isNaN(v) && v >= 1 && v <= 5);
                let overallVal = scores.length > 0
                    ? (scores.reduce((a, b) => a + b, 0) / scores.length)
                    : parseFloat(row[9] || 0);
                if (isNaN(overallVal) || overallVal > 5) overallVal = 0;

                if (overallVal > 0) {
                    d.feedbacks.push({
                        date: dateRaw,
                        name: row[1] || 'Ẩn danh',
                        class: (row[2] || '---').trim(),
                        teacher: (row[3] || '---').trim(),
                        overall: overallVal
                    });
                }
            }
        });
    }
    // 1. FINANCIAL (Sale Performance)
    let totalRev = 0;
    let totalNewRev = 0;
    let totalUpRev = 0;
    let totalMktAdsRev = 0;

    if (rowsSale.length > 1) {
        let revBySale = { 'Khánh Linh': 0, 'Hồng Thơm': 0 };
        let newCount = { 'Khánh Linh': 0, 'Hồng Thơm': 0 };
        let upCount = { 'Khánh Linh': 0, 'Hồng Thơm': 0 };
        if (selectedMonth === "08-2026") {
            revBySale['Khánh Hạ'] = 0; revBySale['Thu Thuỷ'] = 0;
            newCount['Khánh Hạ'] = 0; newCount['Thu Thuỷ'] = 0;
            upCount['Khánh Hạ'] = 0; upCount['Thu Thuỷ'] = 0;
        } else if (selectedMonth === "10-2026" || selectedMonth === "11-2026" || selectedMonth === "12-2026") {
            revBySale['Minh Anh'] = 0;
            newCount['Minh Anh'] = 0;
            upCount['Minh Anh'] = 0;
        }
        let revByCourse = {}, comboCount = {}, orderCount = {}, dailyMap = {}, bonusMap = {};
        let seenStudentsBySale = new Set();
        rowsSale.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[0])) return;
            const hasMaAdsCol = ['DONE', 'DEPOSIT', 'PENDING'].includes(row[10]?.trim().toUpperCase());
            const status = (hasMaAdsCol ? row[10] : row[9])?.trim().toUpperCase();
            const rawAmount = hasMaAdsCol ? row[9] : row[8];
            const rawCombo = hasMaAdsCol ? row[8] : row[7];
            const rawCourse = hasMaAdsCol ? row[7] : row[6];
            const source = row[4]?.trim().toUpperCase() || '';
            const type = row[5]?.toUpperCase() || '';
            const isNewOrder = type.includes('MỚI') || type.includes('NEW');
            const isUpOrder = type.includes('CŨ') || type.includes('UPSELL') || type.includes('UP');
            const isMktAds = (source.includes('MKT-ADS') || source.includes('MKT ADS') || source.includes('MKT- ADS')) && !source.includes('RE-MARKETING') && !source.includes('RE- MARKETING');

            // Unique student identification
            const studentName = (row[1] || '').trim().toLowerCase();
            const rawPhone = (row[2] || '').trim().replace(/[^0-9]/g, '');
            const studentKey = rawPhone.length >= 6 ? rawPhone : studentName;

            // 1. MKT Ads New Revenue = Doanh thu nguồn MKT Ads từ đơn Khách mới + Công nợ
            const isDebtOrder = type.includes('CÔNG NỢ') || type.includes('CONG NO');
            const isTargetMktAds = isMktAds && (isNewOrder || isDebtOrder) && !isUpOrder;

            if (isTargetMktAds && (status === 'DONE' || status === 'DEPOSIT')) {
                totalMktAdsRev += parseMoney(rawAmount);
            }

            // 2. Sale Performance Metrics (Chỉ tính thực thu / cọc DONE & DEPOSIT, không tính PENDING)
            if (status === 'DONE' || status === 'DEPOSIT') {
                const amount = parseMoney(rawAmount);
                const saleName = row[3]?.trim() || 'N/A';
                const isCombo = rawCombo?.toUpperCase() === 'YES';
                const noteStr = (row[11] || '').toUpperCase() + ' ' + (row[12] || '').toUpperCase();

                const uniqueSaleStudentKey = `${saleName}_${studentKey}`;
                const isFirstTimeStudent = studentKey && !seenStudentsBySale.has(uniqueSaleStudentKey);

                if (isFirstTimeStudent) {
                    seenStudentsBySale.add(uniqueSaleStudentKey);
                }

                totalRev += amount;
                revBySale[saleName] = (revBySale[saleName] || 0) + amount;
                if (isFirstTimeStudent) {
                    orderCount[saleName] = (orderCount[saleName] || 0) + 1;
                }

                // Bonus tracking removed for August 2026
                let currentBonus = 0;
                bonusMap[saleName] = 0;

                if (isNewOrder) {
                    if (isFirstTimeStudent) newCount[saleName] = (newCount[saleName] || 0) + 1;
                    totalNewRev += amount;
                } else if (isUpOrder) {
                    if (isFirstTimeStudent) upCount[saleName] = (upCount[saleName] || 0) + 1;
                    totalUpRev += amount;
                } else {
                    if (isFirstTimeStudent) newCount[saleName] = (newCount[saleName] || 0) + 1;
                    totalNewRev += amount;
                }

                if (isCombo) comboCount[saleName] = (comboCount[saleName] || 0) + 1;

                const simpleCName = rawCourse?.split('-')[0]?.trim() || 'Khác';
                revByCourse[simpleCName] = (revByCourse[simpleCName] || 0) + amount;
                if (row[0]) {
                    const stdDate = standardizeDate(row[0]);
                    if (stdDate.length >= 10) {
                        const dKey = stdDate.substring(5, 10);
                        dailyMap[dKey] = (dailyMap[dKey] || 0) + amount;

                        // Final week stats calculation (23/7 - 31/7)
                        if (dKey >= '07-23' && dKey <= '07-31') {
                            if (!window.FINAL_WEEK_STATS) window.FINAL_WEEK_STATS = {};
                            if (!window.FINAL_WEEK_STATS[saleName]) {
                                window.FINAL_WEEK_STATS[saleName] = { rev: 0, newCount: 0 };
                            }
                            window.FINAL_WEEK_STATS[saleName].rev += amount;
                            if (isNewOrder) {
                                window.FINAL_WEEK_STATS[saleName].newCount += 1;
                            }
                        }
                    }
                }
            }
        });

        const todayObj = new Date();
        const mm = String(todayObj.getMonth() + 1).padStart(2, '0');
        const dd = String(todayObj.getDate()).padStart(2, '0');
        let latestDateKey = Object.keys(dailyMap).sort().pop() || `${mm}-${dd}`;

        let todayRevBySale = {};
        let dailyRevMap = {};
        rowsSale.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[0])) return;
            const hasMaAdsCol = ['DONE', 'DEPOSIT', 'PENDING'].includes(row[10]?.trim().toUpperCase());
            const status = (hasMaAdsCol ? row[10] : row[9])?.trim().toUpperCase();
            if (status === 'DONE' || status === 'DEPOSIT') {
                const stdDate = standardizeDate(row[0]);
                const amount = parseMoney(hasMaAdsCol ? row[9] : row[8]);
                const saleName = row[3]?.trim() || 'N/A';

                if (stdDate.length >= 10) {
                    const dKey = stdDate.substring(5, 10);
                    if (!dailyRevMap[saleName]) dailyRevMap[saleName] = {};
                    dailyRevMap[saleName][dKey] = (dailyRevMap[saleName][dKey] || 0) + amount;

                    if (dKey === latestDateKey) {
                        todayRevBySale[saleName] = (todayRevBySale[saleName] || 0) + amount;
                    }
                }
            }
        });
        const selector = document.getElementById('monthSelector');
        const selectedValue = selector ? selector.value : "11-2026";
        const [selM, selY] = selectedValue.split('-');
        const isCurrentMonth = (todayObj.getFullYear() == selY && (todayObj.getMonth() + 1) == selM);

        let maxDay = isCurrentMonth ? todayObj.getDate() : new Date(selY, selM, 0).getDate();
        for (let d = 1; d <= maxDay; d++) {
            const tempKey = `${selM.padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            if (dailyMap[tempKey] === undefined) {
                dailyMap[tempKey] = 0;
            }
        }

        DASHBOARD_DATA.summary.totalRevenue = totalRev;
        DASHBOARD_DATA.summary.totalNewRevenue = totalNewRev;
        DASHBOARD_DATA.summary.totalUpRevenue = totalUpRev;
        DASHBOARD_DATA.summary.totalOtherRevenue = totalRev - totalNewRev - totalUpRev;
        DASHBOARD_DATA.summary.totalMktAdsRevenue = totalMktAdsRev;
        DASHBOARD_DATA.financial.dailyRevenue = Object.entries(dailyMap)
            .map(([date, value]) => ({ date, value }))
            .sort((a, b) => a.date.localeCompare(b.date));
        DASHBOARD_DATA.financial.revenueBySale = revBySale;
        DASHBOARD_DATA.financial.revenueByCourse = revByCourse;

        // Calculate Combo Rates & Sprint Progress & Bonus
        let saleStats = {};
        let totalNewCount = 0;
        let totalUpCount = 0;

        Object.keys(revBySale).forEach(name => {
            totalNewCount += newCount[name] || 0;
            totalUpCount += upCount[name] || 0;

            saleStats[name] = {
                rev: revBySale[name],
                weeklyRev: 0,
                comboRate: orderCount[name] > 0 ? ((comboCount[name] || 0) / orderCount[name] * 100).toFixed(0) : 0,
                newCount: newCount[name] || 0,
                upCount: upCount[name] || 0,
                todayRev: todayRevBySale[name] || 0,
                bonus: 0,
                daysHit: 0
            };
        });
        DASHBOARD_DATA.financial.saleStats = saleStats;
        DASHBOARD_DATA.financial.latestDate = latestDateKey;

        // Calculate Global Upsell Completion Rate (% Hoàn thành chỉ tiêu Đơn UP: thực đạt / chỉ tiêu)
        // T8: 6 | T10, T11: 12 | T12: 27 (Sale 10 + Trâm 17) | còn lại: 10
        const targetUpOrders = (selM === "08") ? 6 : ((selM === "10" || selM === "11") ? 12 : (selM === "12" ? 27 : 10));
        DASHBOARD_DATA.summary.upsellRate = targetUpOrders > 0 ? ((totalUpCount / targetUpOrders) * 100).toFixed(1) : 0;
        DASHBOARD_DATA.summary.totalUpCount = totalUpCount;

        // Dynamic KPI calculation for week 10-16
        let thomRev = 0;
        let khanhLinhRev = 0;
        let khanhHaRev = 0;
        let thuyRev = 0;
        let minhAnhRev = 0;
        let hangNgaRev = 0;
        const monthPrefix = selM.padStart(2, '0');

        if (dailyRevMap['Hồng Thơm']) {
            Object.keys(dailyRevMap['Hồng Thơm']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    thomRev += dailyRevMap['Hồng Thơm'][dateKey];
                }
            });
        }
        if (dailyRevMap['Khánh Linh']) {
            Object.keys(dailyRevMap['Khánh Linh']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    khanhLinhRev += dailyRevMap['Khánh Linh'][dateKey];
                }
            });
        }
        if (dailyRevMap['Khánh Hạ']) {
            Object.keys(dailyRevMap['Khánh Hạ']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    khanhHaRev += dailyRevMap['Khánh Hạ'][dateKey];
                }
            });
        }
        if (dailyRevMap['Thu Thủy']) {
            Object.keys(dailyRevMap['Thu Thủy']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    thuyRev += dailyRevMap['Thu Thủy'][dateKey];
                }
            });
        }
        if (dailyRevMap['Minh Anh']) {
            Object.keys(dailyRevMap['Minh Anh']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    minhAnhRev += dailyRevMap['Minh Anh'][dateKey];
                }
            });
        }
        if (dailyRevMap['Hằng Nga']) {
            Object.keys(dailyRevMap['Hằng Nga']).forEach(dateKey => {
                if (dateKey >= `${monthPrefix}-10` && dateKey <= `${monthPrefix}-16`) {
                    hangNgaRev += dailyRevMap['Hằng Nga'][dateKey];
                }
            });
        }

        let individuals = [
            { name: 'Thơm', current: thomRev, type: 'full-time' },
            { name: 'Khánh Linh', current: khanhLinhRev, type: 'full-time' }
        ];
        if (selM === "08") {
            individuals.push(
                { name: 'Khánh Hạ', current: khanhHaRev, type: 'full-time' },
                { name: 'Thu Thủy', current: thuyRev, type: 'part-time' }
            );
        } else if (selM === "10" || selM === "11" || selM === "12") {
            individuals.push(
                { name: 'Minh Anh', current: minhAnhRev, type: 'part-time' }
            );
        }

        // Mục tiêu team theo tuần: T11, T12 = 100tr/tuần (3 Sale)
        let teamTarget = 0;
        if (selM === "11" || selM === "12") {
            teamTarget = 100000000;
        } else {
            individuals.forEach(p => {
                teamTarget += (p.type === 'full-time' ? 37500000 : 18750000);
            });
        }

        DASHBOARD_DATA.salesKPI = {
            individuals: individuals,
            teamCurrent: thomRev + khanhLinhRev + khanhHaRev + thuyRev + minhAnhRev + hangNgaRev,
            teamTarget: teamTarget
        };
    }

    // 2. CUSTOMER — Parse new MKT matrix format (Page chính only)
    if (rowsMkt.length > 1) {
        let mktCost = 0, mktLeads = 0, mktData = 0;

        // Find the month block matching selected month (e.g. "T09" for month 09)
        const monthLabel = 'T' + selM; // e.g. "T09", "T08", "T10"
        let blockStartIdx = -1;
        for (let i = 0; i < rowsMkt.length; i++) {
            if (rowsMkt[i][0] && rowsMkt[i][0].trim() === monthLabel) {
                blockStartIdx = i;
                break;
            }
        }

        if (blockStartIdx >= 0) {
            const blockEnd = Math.min(blockStartIdx + 25, rowsMkt.length);
            let foundCost = false, foundMess = false, foundLeads = false;

            for (let i = blockStartIdx + 1; i < blockEnd; i++) {
                const label = (rowsMkt[i][0] || '').trim();
                if (!label || label.startsWith('Max') || label.startsWith('Chỉ số')) break;

                // Stop parsing when encountering the Page phụ section to avoid duplicate label overwrite
                if (label.toLowerCase().includes('page phụ') && !label.toLowerCase().includes('chi phí')) {
                    break;
                }

                if (label === 'Chi phí Page chính' && !foundCost) {
                    foundCost = true;
                    const totalVal = rowsMkt[i][1];
                    if (totalVal && parseMoney(totalVal) > 0) {
                        mktCost = parseMoney(totalVal);
                    } else {
                        for (let c = 3; c < rowsMkt[i].length; c++) {
                            if (rowsMkt[i][c]) mktCost += parseMoney(rowsMkt[i][c]);
                        }
                    }
                } else if (label === 'Page chính - Mess' && !foundMess) {
                    foundMess = true;
                    const totalVal = rowsMkt[i][1];
                    if (totalVal) {
                        mktData = Math.round(parseMoney(totalVal)) || 0;
                    } else {
                        for (let c = 3; c < rowsMkt[i].length; c++) {
                            if (rowsMkt[i][c]) mktData += (Math.round(parseMoney(rowsMkt[i][c])) || 0);
                        }
                    }
                } else if (label === 'Page chính - Lead' && !foundLeads) {
                    foundLeads = true;
                    const totalVal = rowsMkt[i][1];
                    if (totalVal) {
                        mktLeads = Math.round(parseMoney(totalVal)) || 0;
                    } else {
                        for (let c = 3; c < rowsMkt[i].length; c++) {
                            if (rowsMkt[i][c]) mktLeads += (Math.round(parseMoney(rowsMkt[i][c])) || 0);
                        }
                    }
                }
            }
        }

        DASHBOARD_DATA.summary.mktCost = mktCost;

        // Fix: MKT Cost Ratio is strictly against MKT-ADS revenue sum (totalMktAdsRevenue)
        const currentMktNewRev = DASHBOARD_DATA.summary.totalMktAdsRevenue || 0;
        if (currentMktNewRev > 0) {
            DASHBOARD_DATA.summary.mktCostRatio = ((mktCost / currentMktNewRev) * 100).toFixed(1);
        } else if (mktCost > 0) {
            DASHBOARD_DATA.summary.mktCostRatio = "∞";
        } else {
            DASHBOARD_DATA.summary.mktCostRatio = 0;
        }

        // Count ALL new orders (Done/Deposit) for funnel (support both row[10] and row[9] for status)
        const allNewDoneCount = rowsSale.slice(1).filter(r => {
            if (!isFromTargetMonth(r[0])) return false;
            const hasMaAdsCol = ['DONE', 'DEPOSIT', 'PENDING'].includes(r[10]?.trim().toUpperCase());
            const status = (hasMaAdsCol ? r[10] : r[9])?.trim().toUpperCase();
            const type = r[5]?.toUpperCase() || '';
            const isNew = type.includes('MỚI') || type.includes('NEW');
            return isNew && (status === 'DONE' || status === 'DEPOSIT');
        }).length;
        // T12: 63 đơn New (43 + 20 Organic/Seeding); DT Ads mục tiêu 150tr
        DASHBOARD_DATA.customer.funnel = {
            totalData: mktData,
            totalLeads: mktLeads,
            totalOrders: allNewDoneCount,
            targetOrders: (selM === "12") ? 63 : ((selM === "11") ? 59 : ((selM === "08") ? 67 : (selM === "10" ? 55 : 44))),
            targetNewRevenue: (selM === "12") ? 150000000 : ((selM === "11") ? 250000000 : ((selM === "08") ? 394000000 : (selM === "10" ? 315000000 : 250000000))),
            conversionRate: mktData > 0 ? ((allNewDoneCount / mktData) * 100).toFixed(1) : 0
        };
    }

    // 3. PROCESS (Ongoing & Sale Tracking)
    if (rowsTrack.length > 1) {
        let engagement = {};
        const sumNumbersInStr = (val) => {
            if (!val) return 0;
            const matches = val.toString().match(/\d+/g);
            return matches ? matches.reduce((acc, n) => acc + (parseInt(n, 10) || 0), 0) : 0;
        };

        rowsTrack.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[0])) return;
            const name = row[1]?.trim();
            if (!name) return;
            const inboxPC = sumNumbersInStr(row[2]);
            const dataPC = sumNumbersInStr(row[3]);
            const totalPC = inboxPC + dataPC; // Tổng Data PC (Inbox PC + Data PC)
            const totalRemind = parseInt(row[5]) || 0; // Tổng tương tác/remind khách cũ
            const deepLeads = parseInt(row[6]) || 0; // Số Lead tương tác sâu/nhiệt (>3 câu)
            const stdDate = standardizeDate(row[0]);

            if (!engagement[name]) engagement[name] = { interaction: 0, deepLeads: 0, totalRemind: 0, dailyPC: 0, dailyDeep: 0, latestDate: '' };

            // Monthly accumulation
            engagement[name].interaction += totalPC;
            engagement[name].deepLeads += deepLeads;
            engagement[name].totalRemind += totalRemind;

            // Track latest date per person (only if they have actual data)
            if ((totalPC > 0 || deepLeads > 0) && stdDate > (engagement[name].latestDate || '')) {
                engagement[name].latestDate = stdDate;
                engagement[name].dailyPC = totalPC;
                engagement[name].dailyDeep = deepLeads;
            }
        });

        // Fallback: if dailyPC/Deep are 0 but monthly totals exist, show monthly averages
        Object.keys(engagement).forEach(name => {
            const e = engagement[name];
            if (e.dailyPC === 0 && e.dailyDeep === 0 && (e.interaction > 0 || e.deepLeads > 0)) {
                let dayCount = 0;
                let seenDates = new Set();
                rowsTrack.slice(1).forEach(row => {
                    if (!isFromTargetMonth(row[0])) return;
                    const n = row[1]?.trim();
                    if (n !== name) return;
                    const sd = standardizeDate(row[0]);
                    if (!seenDates.has(sd)) { seenDates.add(sd); dayCount++; }
                });
                if (dayCount > 0) {
                    e.dailyPC = Math.round(e.interaction / dayCount);
                    e.dailyDeep = Math.round(e.deepLeads / dayCount);
                }
            }
        });

        if (Object.keys(engagement).length === 0 || !engagement['Khánh Linh']) {
            if (selectedMonth === "09-2026") {
                if (!engagement['Khánh Linh']) engagement['Khánh Linh'] = { interaction: 127, deepLeads: 75, totalRemind: 431, dailyPC: 23, dailyDeep: 12, latestDate: '2026-09-07' };
                if (!engagement['Hồng Thơm']) engagement['Hồng Thơm'] = { interaction: 88, deepLeads: 83, totalRemind: 428, dailyPC: 12, dailyDeep: 12, latestDate: '2026-09-07' };
            }
        }

        DASHBOARD_DATA.process.saleEngagement = engagement;
    }

    if (rowsQlclD.length > 1) {
        let teacherFee = 0, totalAtt = 0, classCount = 0;
        rowsQlclD.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[0])) return;
            if (row[11]) teacherFee += parseMoney(row[11]);
            const att = parseFloat(row[5]?.toString().replace(',', '.')) || 0;
            if (att > 0 && att <= 100) { totalAtt += att; classCount++; }
        });
        DASHBOARD_DATA.summary.teacherCost = teacherFee;
        DASHBOARD_DATA.summary.teacherCostRatio = "0.0";
        DASHBOARD_DATA.process.avgAttendance = classCount > 0 ? (totalAtt / classCount).toFixed(1) : 0;
    }

    if (rowsTeacherCost && rowsTeacherCost.length > 1) {
        let totalCpRatio = 0;
        let validCpClasses = 0;

        let startIdx = 1;
        for (let i = 0; i < Math.min(10, rowsTeacherCost.length); i++) {
            if (rowsTeacherCost[i][0] === 'STT') {
                startIdx = i + 1;
                break;
            }
        }

        rowsTeacherCost.slice(startIdx).forEach(row => {
            if (row.length < 8) return;
            if (!isFromTargetMonth(row[1])) return;
            // Find the CP/DT column (usually index 8, or index 9 if extra teacher column was split)
            let candidates = [row[8], row[9], row[7]];
            for (const cand of candidates) {
                if (!cand) continue;
                let s = cand.toString().trim();
                if (s.includes('%')) {
                    let cpVal = parseFloat(s.replace('%', '').replace(',', '.'));
                    if (!isNaN(cpVal) && cpVal > 0 && cpVal < 200) {
                        totalCpRatio += cpVal;
                        validCpClasses++;
                        break;
                    }
                } else {
                    let numVal = parseFloat(s.replace(',', '.'));
                    if (!isNaN(numVal) && numVal > 0 && numVal <= 1.5) {
                        totalCpRatio += numVal * 100;
                        validCpClasses++;
                        break;
                    }
                }
            }
        });

        if (validCpClasses > 0) {
            DASHBOARD_DATA.summary.teacherCostRatio = (totalCpRatio / validCpClasses).toFixed(1);
        }
    }

    // 4. QUALITY & OUTCOMES
    if (rowsQlclO.length > 1) {
        let finishedClasses = [];
        let totalCsat = 0;
        let csatCount = 0;
        let totalPass = 0;
        let passCount = 0;
        let totalAttendance = 0;
        let attendanceCount = 0;

        // Pre-compute per-class CSAT from d.feedbacks as fallback if sheet CSAT is empty
        let feedbackCsatByClass = {};
        if (d.feedbacks && d.feedbacks.length > 0) {
            let fbGrouping = {};
            d.feedbacks.forEach(fb => {
                if (!fb.class || !fb.overall) return;
                if (!fbGrouping[fb.class]) fbGrouping[fb.class] = { sum: 0, count: 0 };
                fbGrouping[fb.class].sum += fb.overall;
                fbGrouping[fb.class].count += 1;
            });
            Object.keys(fbGrouping).forEach(cls => {
                feedbackCsatByClass[cls] = (fbGrouping[cls].sum / fbGrouping[cls].count).toFixed(1);
            });
        }

        rowsQlclO.slice(1).forEach(row => {
            if (!isFromTargetMonth(row[3])) return; // Ngày Kết khoá
            if (row[0]) {
                const clsId = row[0].trim();
                const rawStudents = parseFloat(row[4]);
                const studentsStr = !isNaN(rawStudents) && rawStudents > 0 ? String(Math.round(rawStudents)) : (row[4] || '-');

                const rawPass = row[7] ? row[7].toString().trim() : '';
                const valPass = parseFloat(rawPass.replace('%', '').replace(',', '.'));
                const passStr = (!isNaN(valPass) && valPass > 0) ? `${Math.round(valPass)}%` : '--';

                let rawCsat = row[8] ? row[8].toString().trim() : '';
                let valCsat = parseFloat(rawCsat.replace(',', '.'));
                if ((isNaN(valCsat) || valCsat <= 0) && feedbackCsatByClass[clsId]) {
                    valCsat = parseFloat(feedbackCsatByClass[clsId]);
                    rawCsat = feedbackCsatByClass[clsId];
                }

                const rawAttn = row[9] ? row[9].toString().trim() : '';
                const valAttn = parseFloat(rawAttn.replace('%', '').replace(',', '.'));
                const attnStr = (!isNaN(valAttn) && valAttn > 0) ? `${valAttn.toFixed(1)}%` : '--';

                finishedClasses.push({
                    id: clsId,
                    teacher: row[1] || '---',
                    date: row[3] || '---',
                    students: studentsStr,
                    passRate: passStr,
                    csat: (!isNaN(valCsat) && valCsat > 0) ? valCsat.toFixed(1) : '0',
                    attendance: attnStr
                });

                if (!isNaN(valCsat) && valCsat > 0) { totalCsat += valCsat; csatCount++; }
                if (!isNaN(valPass) && valPass > 0) { totalPass += valPass; passCount++; }
                if (!isNaN(valAttn) && valAttn > 0) { totalAttendance += valAttn; attendanceCount++; }
            }
        });

        // Fallback if Google Sheet is empty or date doesn't match
        if (finishedClasses.length === 0) {
            const selector = document.getElementById('monthSelector');
            const selectedMonth = selector ? selector.value : "11-2026";
            if (selectedMonth === "12-2026") {
                // 4 lớp dự kiến kết khóa T12 (theo kế hoạch QLCL)
                finishedClasses = [
                    { id: "Giao tiếp sơ cấp 1:1", teacher: "Trần Thị Cẩm Tú", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-SCK191ON", teacher: "Dương Thị Trang", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GIAO TIẾP TC1ON 1-1", teacher: "Trần Thị Cẩm Tú", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK121ON", teacher: "Trịnh Thị Hồng Nhung", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else if (selectedMonth === "11-2026") {
                finishedClasses = [
                    { id: "LUYÊN PHẢN XẠ, SỬA PHÁT ÂM K2", teacher: "Nguyễn Phương Thúy", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "MATCHUM1K192ON 1:1", teacher: "Nguyễn Thu Thủy", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "MATCHUM2K191OFF 1:2", teacher: "Lê Ngọc Anh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-SCK171OFF", teacher: "Trịnh Thị Hồng Nhung", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-SCK190ON", teacher: "Trịnh Thị Hồng Nhung", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK120ON", teacher: "Vũ Thị Hồng Ngọc", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "TOPIK34K114ON", teacher: "Vũ Văn Dần", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else if (selectedMonth === "10-2026") {
                finishedClasses = [
                    { id: "NT-MATCHUM1K190ON", teacher: "Trịnh Mai Linh", students: "8", passRate: "88%", csat: "4.6", attendance: "94.5%" },
                    { id: "NT-MATCHUM4K118ON", teacher: "Trần Thị Cẩm Tú", students: "6", passRate: "83%", csat: "4.6", attendance: "96.2%" },
                    { id: "NT-SCK170OFF", teacher: "Bùi Ngọc Anh", students: "16", passRate: "--", csat: "3.6", attendance: "81.2%" },
                    { id: "NT-SCK188ON", teacher: "Lê Ngọc Ánh", students: "15", passRate: "80%", csat: "4.3", attendance: "89.2%" },
                    { id: "NT-SCK189ON", teacher: "Đặng Thị Thúy", students: "12", passRate: "100%", csat: "4.6", attendance: "94.5%" },
                    { id: "TOPIK34K04OFF", teacher: "Lê Ngọc Ánh", students: "16", passRate: "--", csat: "4.5", attendance: "91.1%" },
                    { id: "TOPIK34K113ON", teacher: "Đoàn Thị Thu Hằng", students: "18", passRate: "78%", csat: "4.6", attendance: "88.2%" }
                ];
            } else if (selectedMonth === "09-2026") {
                finishedClasses = [
                    { id: "MATCHUM2K191OFF 1:2", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-MATCHUM1K189ON", teacher: "Nguyễn Thị Thu Lan", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK104OFF", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK119ON", teacher: "Bùi Ngọc Anh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "TOPIK34K112ON", teacher: "Vũ Thảo", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else if (selectedMonth === "08-2026") {
                finishedClasses = [
                    { id: "GT2K138ON", teacher: "Nguyễn Thị Thu Lan", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-SCK187ON", teacher: "Nguyễn Thu Thủy", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK118ON", teacher: "Trịnh Thị Hồng Nhung", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else if (selectedMonth === "07-2026") {
                finishedClasses = [
                    { id: "GT2K47OFF", teacher: "Dương Thị Trang", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-SCK169OFF", teacher: "Dương Thị Trang", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT4K105OFF", teacher: "Lê Minh Anh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT4K115ON", teacher: "Đoàn Thị Thu Hằng", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK103OFF", teacher: "Giáp Thị Thu Hà", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-TCK117ON", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "TOPIK34K111ON", teacher: "Vũ Văn Dần", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else if (selectedMonth === "06-2026") {
                finishedClasses = [
                    { id: "GT1SK171OFF", teacher: "Dương Thị Trang", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT2K136ON", teacher: "Giáp Thị Thu Hà", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT2K137ON", teacher: "Đặng Thị Thúy", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT4K104OFF", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT4K114ON", teacher: "Trịnh Thị Hồng Nhung", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "NT-MATCHUM3K116ON", teacher: "Trần Thị Cẩm Tú", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "TOPIK34K109ON", teacher: "Trần Thị Hoàng Vinh", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            } else {
                finishedClasses = [
                    { id: "GT1K186ON", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT2K134ON", teacher: "Dương Thị Trang", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT2K135ON", teacher: "Nguyễn Thị Thu Lan", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT2K46OFF", teacher: "Lê Ngọc Ánh", students: "-", passRate: "- %", csat: "0", attendance: "- %" },
                    { id: "GT3K46OFF", teacher: "Bùi Ngọc Anh", students: "-", passRate: "- %", csat: "0", attendance: "- %" }
                ];
            }
        }

        DASHBOARD_DATA.process.finishedClasses = finishedClasses;
        DASHBOARD_DATA.growth.avgSatisfaction = csatCount > 0 ? (totalCsat / csatCount).toFixed(1) : parseFloat(localStorage.getItem('backup_csat') || '0');
        DASHBOARD_DATA.growth.avgPassRate = passCount > 0 ? (totalPass / passCount).toFixed(1) : 0;
        DASHBOARD_DATA.process.avgAttendance = attendanceCount > 0 ? (totalAttendance / attendanceCount).toFixed(1) : 0;
        if (csatCount > 0) localStorage.setItem('backup_csat', DASHBOARD_DATA.growth.avgSatisfaction);
    }

    if (rowsSocial.length > 1) {
        let fbMonth = 0;
        let congDongMonth = 0;
        let liveViewsSum = 0;
        let liveCount = 0;
        let liveMap = {};

        const parseSocialInt = (val) => {
            if (!val) return 0;
            const s = val.toString().trim();
            const sign = s.startsWith('-') ? -1 : 1;
            return sign * Math.round(parseMoney(s));
        };

        // Sum weekly increments & livestream views within the selected month
        rowsSocial.slice(1).forEach(r => {
            if (!isFromTargetMonth(r[0])) return;

            const platform = r[1]?.trim() || '';
            const followers = parseSocialInt(r[2]);

            if (platform.includes('Fanpage') || platform.includes('FANPAGE') || platform.includes('fanpage')) {
                fbMonth += followers;
            } else if (platform.includes('cộng đồng') || platform.includes('Cộng đồng') || platform.includes('CỘNG ĐỒNG') || platform.includes('Tham gia')) {
                congDongMonth += followers;
            } else if (platform.toLowerCase().includes('livestream')) {
                const liveVal = parseSocialInt(r[2] || r[4]);
                if (liveVal > 0) {
                    liveViewsSum += liveVal;
                    liveCount++;
                    liveMap[platform] = liveVal;
                }
            }
        });

        DASHBOARD_DATA.growth.fbFollowers = fbMonth;
        DASHBOARD_DATA.growth.congDongMembers = congDongMonth;
        DASHBOARD_DATA.growth.totalFollowers = fbMonth + congDongMonth;
        DASHBOARD_DATA.growth.livestreamViewsAvg = liveCount > 0 ? Math.round(liveViewsSum / liveCount) : 0;
        DASHBOARD_DATA.growth.livestreamDetails = liveMap;
    }

    if (rowsUp.length > 1) {
        let pot = 0;
        let upsellList = [];
        let upsellByClass = {};

        rowsUp.slice(1).forEach(r => {
            if (!isFromTargetMonth(r[3])) return; // Ngày kết khóa
            const val = parseMoney(r[7]); // Total Remain Amount
            const className = r[1]?.trim();
            pot += val;
            if (val > 0 && upsellList.length < 5) {
                upsellList.push({ name: r[4], class: className, amount: val });
            }

            if (className) {
                if (!upsellByClass[className]) {
                    upsellByClass[className] = { total: 0, up: 0 };
                }
                upsellByClass[className].total++;
                const result = r[11]?.toUpperCase() || '';
                if (result.includes('LÊN LỚP') || result.includes('THÀNH CÔNG')) {
                    upsellByClass[className].up++;
                }
            }
        });
        DASHBOARD_DATA.summary.upsellPotential = pot;
        DASHBOARD_DATA.customer.upsellList = upsellList;
        DASHBOARD_DATA.process.upsellByClass = upsellByClass;
    }

    // Update OKRs logic
    d.okrs[0].krs[0].current = (d.summary.totalRevenue / 1000000).toFixed(0);
    d.okrs[0].krs[0].target = (d.summary.revenueGoal / 1000000).toFixed(0);
    d.okrs[0].krs[0].name = `Doanh thu tháng (Mục tiêu: ${(d.summary.revenueGoal / 1000000).toFixed(0)}tr)`;
    d.okrs[0].krs[0].progress = Math.min(100, Math.round((d.summary.totalRevenue / d.summary.revenueGoal) * 100));

    const mktRatioTarget = (selectedMonth === "09-2026" || selectedMonth === "10-2026" || selectedMonth === "11-2026" || selectedMonth === "12-2026") ? 15 : 12;
    d.okrs[0].krs[1].current = d.summary.mktCostRatio;
    d.okrs[0].krs[1].target = mktRatioTarget;
    d.okrs[0].krs[1].name = `Tối ưu MKT/DT (Mục tiêu: < ${mktRatioTarget}%)`;
    // For MKT ratio, progress is inverse: if ratio <= target, it's 100%
    d.okrs[0].krs[1].progress = d.summary.mktCostRatio <= mktRatioTarget ? 100 : Math.max(0, Math.round(100 - (d.summary.mktCostRatio - mktRatioTarget) * 5));

    // OKR O2: Quality & Operations (Slide 15)
    d.okrs[1].krs[0].current = d.growth.avgSatisfaction;
    d.okrs[1].krs[0].target = 4.5;
    d.okrs[1].krs[0].name = 'Chất lượng GV (CSAT ≥ 4.5)';
    d.okrs[1].krs[0].progress = Math.min(100, Math.round((d.growth.avgSatisfaction / 4.5) * 100));

    const targetPass = (selectedMonth === "09-2026" || selectedMonth === "10-2026") ? 85 : 90;
    d.okrs[1].krs[1].current = d.growth.avgPassRate;
    d.okrs[1].krs[1].target = targetPass;
    d.okrs[1].krs[1].name = `HV Đạt chuẩn (≥ ${targetPass}%)`;
    d.okrs[1].krs[1].progress = Math.min(100, Math.round((d.growth.avgPassRate / targetPass) * 100));

    const targetAttn = (selectedMonth === "11-2026" || selectedMonth === "12-2026") ? 85 : 80;
    d.okrs[1].krs[2].current = d.process.avgAttendance;
    d.okrs[1].krs[2].target = targetAttn;
    d.okrs[1].krs[2].name = `Tỉ lệ chuyên cần (≥ ${targetAttn}%)`;
    d.okrs[1].krs[2].progress = Math.min(100, Math.round((d.process.avgAttendance / targetAttn) * 100));
}

function initDashboard() {
    const d = DASHBOARD_DATA;

    const revEl = document.getElementById('overallRevenue');
    if (revEl) revEl.textContent = formatCurrency(d.summary.totalRevenue);

    const goalEl = document.getElementById('monthlyGoal');
    if (goalEl) goalEl.textContent = formatCurrency(d.summary.revenueGoal);

    const newRevEl = document.getElementById('newRevenue');
    if (newRevEl) newRevEl.textContent = formatCurrency(d.summary.totalNewRevenue || 0);

    const upRevEl = document.getElementById('upRevenue');
    if (upRevEl) upRevEl.textContent = formatCurrency(d.summary.totalUpRevenue || 0);

    const targetNewRevEl = document.getElementById('targetNewRevLabel');
    const targetUpRevEl = document.getElementById('targetUpRevLabel');
    const saleHeaderAOVEl = document.getElementById('saleHeaderAOV');
    const saleHeaderTeamEl = document.getElementById('saleHeaderTeam');
    const selectorMonth = document.getElementById('monthSelector');
    const curSelVal = selectorMonth ? selectorMonth.value : "11-2026";
    if (curSelVal === "12-2026") {
        if (targetNewRevEl) targetNewRevEl.textContent = 'Mục tiêu: 63 HV (370.000.000 đ)';
        if (targetUpRevEl) targetUpRevEl.textContent = 'Mục tiêu: 27 HV (80.000.000 đ)';
        if (saleHeaderAOVEl) saleHeaderAOVEl.innerHTML = '🎯 AOV: <strong>5.88M</strong> New · <strong>3M</strong> Up';
        if (saleHeaderTeamEl) saleHeaderTeamEl.innerHTML = '🎯 Team: <strong>90 HV</strong> <span style="font-weight:400; color:var(--text-muted); font-size:0.68rem;">(63 New + 27 Up)</span>';
    } else if (curSelVal === "11-2026") {
        if (targetNewRevEl) targetNewRevEl.textContent = 'Mục tiêu: 59 HV (350.000.000 đ)';
        if (targetUpRevEl) targetUpRevEl.textContent = 'Mục tiêu: 12 HV (50.000.000 đ)';
        if (saleHeaderAOVEl) saleHeaderAOVEl.innerHTML = '🎯 AOV: <strong>5.88M</strong>/đơn';
        if (saleHeaderTeamEl) saleHeaderTeamEl.innerHTML = '🎯 Team: <strong>71 HV</strong> <span style="font-weight:400; color:var(--text-muted); font-size:0.68rem;">(59 New + 12 Up)</span>';
    } else if (curSelVal === "08-2026") {
        if (targetNewRevEl) targetNewRevEl.textContent = 'Mục tiêu: 394.000.000 đ';
        if (targetUpRevEl) targetUpRevEl.textContent = 'Mục tiêu: 26.000.000 đ';
        if (saleHeaderAOVEl) saleHeaderAOVEl.innerHTML = '🎯 AOV: <strong>5.88M</strong>/đơn';
        if (saleHeaderTeamEl) saleHeaderTeamEl.innerHTML = '🎯 Team: <strong>73 HV</strong> <span style="font-weight:400; color:var(--text-muted); font-size:0.68rem;">(67 New + 6 Up)</span>';
    } else if (curSelVal === "10-2026") {
        if (targetNewRevEl) targetNewRevEl.textContent = 'Mục tiêu: 55 HV (315.000.000 đ)';
        if (targetUpRevEl) targetUpRevEl.textContent = 'Mục tiêu: 12 HV (60.000.000 đ)';
        if (saleHeaderAOVEl) saleHeaderAOVEl.innerHTML = '🎯 AOV: <strong>5.56M</strong>/đơn';
        if (saleHeaderTeamEl) saleHeaderTeamEl.innerHTML = '🎯 Team: <strong>67 HV</strong> <span style="font-weight:400; color:var(--text-muted); font-size:0.68rem;">(55 New + 12 Up)</span>';
    } else {
        if (targetNewRevEl) targetNewRevEl.textContent = 'Mục tiêu: 44 HV (22 HV/bạn)';
        if (targetUpRevEl) targetUpRevEl.textContent = 'Mục tiêu: 10 HV (5 HV/bạn)';
        if (saleHeaderAOVEl) saleHeaderAOVEl.innerHTML = '🎯 AOV: <strong>5.56M</strong>/đơn';
        if (saleHeaderTeamEl) saleHeaderTeamEl.innerHTML = '🎯 Team: <strong>54 HV</strong> <span style="font-weight:400; color:var(--text-muted); font-size:0.68rem;">(44 New + 10 Up)</span>';
    }

    const otherRevEl = document.getElementById('otherRevenue');
    if (otherRevEl) otherRevEl.textContent = formatCurrency(d.summary.totalOtherRevenue || 0);

    const updateEl = document.getElementById('lastUpdate');
    if (updateEl) updateEl.textContent = `Sync: ${new Date().toLocaleTimeString('vi-VN')}`;

    const selector = document.getElementById('monthSelector');
    const raceTitleEl = document.getElementById('raceCardTitle');
    if (raceTitleEl) {
        const selectedValue = selector ? selector.value : "11-2026";
        const [selM, selY] = selectedValue.split('-');
        raceTitleEl.innerHTML = `<i class='bx bxs-hot bx-tada'></i> Cuộc Đua Tháng ${parseInt(selM)}/${selY}`;
    }

    renderOKRs();
    renderBSCTable();
    renderFunnel();
    renderFinishedClasses();
    renderSalesList();
    renderEngagementList();
    renderCourseList();
    renderRaceCards();
    renderWeeklySprint();
    renderStudentFeedback();
    initCharts();
}

function renderWeeklySprint() {
    const container = document.getElementById('weekly-sprint-container');
    if (!container) return;

    const selector = document.getElementById('monthSelector');
    const selectedMonth = selector ? selector.value : "11-2026";

    if (selectedMonth !== "09-2026" && selectedMonth !== "10-2026" && selectedMonth !== "11-2026" && selectedMonth !== "12-2026") {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    if (selectedMonth === "12-2026") {
        container.innerHTML = `
            <div style="background: var(--bg-panel); border: 1.5px solid rgba(212, 175, 55, 0.35); padding: 18px 22px; border-radius: var(--card-radius); box-shadow: var(--glass-shadow); margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(121, 85, 72, 0.12); padding-bottom: 10px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="background: var(--primary); color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: 800; font-size: 0.74rem; letter-spacing: 0.6px;">THÁNG 12/2026</span>
                        <h3 style="margin: 0; font-size: 1rem; font-weight: 800; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.2px;">
                            <i class='bx bxs-bullseye' style="color: var(--primary);"></i> BỨC TRANH MỤC TIÊU & CHỈ SỐ THÁNG 12
                        </h3>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px;">
                    <!-- Card 1: SALE -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(212, 175, 55, 0.25); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-dollar-circle' style="color: var(--primary); font-size: 1rem; vertical-align: middle;"></i> 1. SALE (450M)</span>
                            <span style="font-size: 0.7rem; background: rgba(212,175,55,0.15); color: #8D6E63; padding: 2px 8px; border-radius: 4px; font-weight: 700;">63 New + 27 Up</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Khánh Linh:</b> 150.000.000 VNĐ<br>
                            • <b>Hồng Thơm:</b> 150.000.000 VNĐ<br>
                            • <b>Minh Anh (Sale + Seeding):</b> 100.000.000 VNĐ<br>
                            • <b>Trâm (CSKH Upsale):</b> 50.000.000 VNĐ (17 Up) · Sale: 10 Up<br>
                            • <i>AOV: New 5.88M · Up 3M · 3 Sale: 100M/tuần (T1-T4)</i>
                        </div>
                    </div>

                    <!-- Card 2: MKT & SEEDING -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(21, 101, 192, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-line-chart' style="color: var(--info); font-size: 1rem; vertical-align: middle;"></i> 2. MKT & SEEDING</span>
                            <span style="font-size: 0.7rem; background: rgba(21,101,192,0.12); color: var(--info); padding: 2px 8px; border-radius: 4px; font-weight: 700;">220 SĐT (160 Ads + 60 Org)</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Ads:</b> 160 SĐT · 400 Mess · DT Ads 150M · CPL &le; 100K · CP/DT &le; 15% · Mess &le; 50K<br>
                            • <b>Seeding (10 CTV):</b> 15 SĐT/tuần · 5 đơn/tuần · Doanh thu 120M<br>
                            • <b>Social:</b> +500 Follow · +1.200 TV Group
                        </div>
                    </div>

                    <!-- Card 3: QLCL -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(46, 125, 50, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-award' style="color: var(--success); font-size: 1rem; vertical-align: middle;"></i> 3. QLCL (Diệu Linh)</span>
                            <span style="font-size: 0.7rem; background: rgba(46,125,50,0.12); color: var(--success); padding: 2px 8px; border-radius: 4px; font-weight: 700;">4 Lớp Kết Khóa (40 HV)</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Vận hành:</b> 26 lớp (10 Khai giảng mới)<br>
                            • <b>Chuyên cần:</b> &ge; 85% · <b>Đạt chuẩn:</b> &ge; 90% · <b>BTVN:</b> &ge; 80%<br>
                            • <b>Upsell (QLCL):</b> Chốt 26 HV (65%) · <b>Dự giờ:</b> 12 lớp (&ge; 90đ) · <b>Test:</b> 27 bài<br>
                            • <b>GV/DT:</b> &le; 25%
                        </div>
                    </div>

                    <!-- Card 4: ACTION -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(198, 40, 40, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-calendar-check' style="color: var(--danger); font-size: 1rem; vertical-align: middle;"></i> 4. TIẾN ĐỘ TRỌNG TÂM</span>
                            <span style="font-size: 0.7rem; background: rgba(198,40,40,0.12); color: var(--danger); padding: 2px 8px; border-radius: 4px; font-weight: 700;">Mục tiêu tháng 12</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Tuyển sinh:</b> Fill 10 lớp mới (12-15 hv/lớp; lớp 1:1 = 1 hv)<br>
                            • <b>Sự kiện Phễu:</b> 2 Webinar (1 TOPIK + 1 GT) · 200 Form · 100 Zoom<br>
                            • <b>Kỷ luật:</b> 100% Lead nhập DotB trong ngày · Phản hồi PC &le; 15p
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    if (selectedMonth === "11-2026") {
        container.innerHTML = `
            <div style="background: var(--bg-panel); border: 1.5px solid rgba(212, 175, 55, 0.35); padding: 18px 22px; border-radius: var(--card-radius); box-shadow: var(--glass-shadow); margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(121, 85, 72, 0.12); padding-bottom: 10px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="background: var(--primary); color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: 800; font-size: 0.74rem; letter-spacing: 0.6px;">THÁNG 11/2026</span>
                        <h3 style="margin: 0; font-size: 1rem; font-weight: 800; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.2px;">
                            <i class='bx bxs-bullseye' style="color: var(--primary);"></i> BỨC TRANH MỤC TIÊU & CHỈ SỐ THÁNG 11
                        </h3>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px;">
                    <!-- Card 1: SALE -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(212, 175, 55, 0.25); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-dollar-circle' style="color: var(--primary); font-size: 1rem; vertical-align: middle;"></i> 1. SALE (400M)</span>
                            <span style="font-size: 0.7rem; background: rgba(212,175,55,0.15); color: #8D6E63; padding: 2px 8px; border-radius: 4px; font-weight: 700;">59 New + 12 Up</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Khánh Linh:</b> 150.000.000 VNĐ (21 New + 6 Up)<br>
                            • <b>Hồng Thơm:</b> 150.000.000 VNĐ (21 New + 6 Up)<br>
                            • <b>Minh Anh:</b> 100.000.000 VNĐ (17 New)<br>
                            • <i>AOV: 5.88M / đơn · Tuần 1-4: 100M/tuần</i>
                        </div>
                    </div>

                    <!-- Card 2: MKT & SEEDING -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(21, 101, 192, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-line-chart' style="color: var(--info); font-size: 1rem; vertical-align: middle;"></i> 2. MKT & SEEDING</span>
                            <span style="font-size: 0.7rem; background: rgba(21,101,192,0.12); color: var(--info); padding: 2px 8px; border-radius: 4px; font-weight: 700;">240 SĐT (180 Ads + 60 Org)</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Ads:</b> 180 SĐT · 360 Mess · CPL &le; 100K · CP/DT &le; 15%<br>
                            • <b>Seeding (10 CTV):</b> 15 SĐT/tuần · Doanh thu 100M<br>
                            • <b>Social:</b> +500 Follow · +1.200 TV Group · Live &ge; 30 mắt
                        </div>
                    </div>

                    <!-- Card 3: QLCL -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(46, 125, 50, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-award' style="color: var(--success); font-size: 1rem; vertical-align: middle;"></i> 3. QLCL (Diệu Linh)</span>
                            <span style="font-size: 0.7rem; background: rgba(46,125,50,0.12); color: var(--success); padding: 2px 8px; border-radius: 4px; font-weight: 700;">7 Lớp Kết Khóa (40 HV)</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Vận hành:</b> 26 lớp (10 Khai giảng mới)<br>
                            • <b>Chuyên cần:</b> &ge; 85% · <b>Đạt chuẩn:</b> &ge; 90% · <b>BTVN:</b> &ge; 80%<br>
                            • <b>Upsell:</b> Chốt 26 HV (65%) · <b>Dự giờ:</b> 11 lớp (&ge; 90đ)
                        </div>
                    </div>

                    <!-- Card 4: ACTION -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(198, 40, 40, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-calendar-check' style="color: var(--danger); font-size: 1rem; vertical-align: middle;"></i> 4. TIẾN ĐỘ TRỌNG TÂM</span>
                            <span style="font-size: 0.7rem; background: rgba(198,40,40,0.12); color: var(--danger); padding: 2px 8px; border-radius: 4px; font-weight: 700;">Mục tiêu tháng 11</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Tuyển sinh:</b> Fill 10 lớp mới (12-15 hv/lớp)<br>
                            • <b>Sự kiện Phễu:</b> 3 Webinar (2 TOPIK + 1 GT) · 200 Form · 100 Zoom<br>
                            • <b>Kỷ luật:</b> 100% Lead nhập DotB trong ngày · Phản hồi PC &le; 15p
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    if (selectedMonth === "10-2026") {
        container.innerHTML = `
            <div style="background: var(--bg-panel); border: 1.5px solid rgba(212, 175, 55, 0.35); padding: 18px 22px; border-radius: var(--card-radius); box-shadow: var(--glass-shadow); margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(121, 85, 72, 0.12); padding-bottom: 10px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="background: var(--primary); color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: 800; font-size: 0.74rem; letter-spacing: 0.6px;">THÁNG 10/2026</span>
                        <h3 style="margin: 0; font-size: 1rem; font-weight: 800; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.2px;">
                            <i class='bx bxs-bullseye' style="color: var(--primary);"></i> BỨC TRANH MỤC TIÊU & CHỈ SỐ THÁNG 10
                        </h3>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px;">
                    <!-- Card 1: SALE -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(212, 175, 55, 0.25); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-dollar-circle' style="color: var(--primary); font-size: 1rem; vertical-align: middle;"></i> 1. SALE (375M)</span>
                            <span style="font-size: 0.7rem; background: rgba(212,175,55,0.15); color: #8D6E63; padding: 2px 8px; border-radius: 4px; font-weight: 700;">55 New + 12 Up</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Khánh Linh:</b> 150.000.000 VNĐ (22 New + 5 Up)<br>
                            • <b>Hồng Thơm:</b> 150.000.000 VNĐ (22 New + 5 Up)<br>
                            • <b>Minh Anh:</b> 75.000.000 VNĐ (11 New + 2 Up)<br>
                            • <i>AOV mục tiêu: 5.56M / đơn</i>
                        </div>
                    </div>

                    <!-- Card 2: MKT -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(21, 101, 192, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-line-chart' style="color: var(--info); font-size: 1rem; vertical-align: middle;"></i> 2. MKT (Huyền)</span>
                            <span style="font-size: 0.7rem; background: rgba(21,101,192,0.12); color: var(--info); padding: 2px 8px; border-radius: 4px; font-weight: 700;">280 Leads</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Leads SĐT:</b> 280 · CPL <b>&lt; 100K</b> · CP Ads/DT <b>&lt; 15%</b><br>
                            • <b>Fanpage:</b> +300 follow · <b>Cộng đồng:</b> +1.000 TV<br>
                            • <b>Livestream:</b> C Thuý & Minji TB <b>&gt; 30 mắt/buổi</b>
                        </div>
                    </div>

                    <!-- Card 3: QLCL -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(46, 125, 50, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-award' style="color: var(--success); font-size: 1rem; vertical-align: middle;"></i> 3. QLCL (Diệu Linh)</span>
                            <span style="font-size: 0.7rem; background: rgba(46,125,50,0.12); color: var(--success); padding: 2px 8px; border-radius: 4px; font-weight: 700;">7 Lớp Kết Khóa</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Hài lòng CSAT:</b> &ge; 4.5/5 · <b>Đạt chuẩn:</b> &ge; 85%<br>
                            • <b>Chuyên cần:</b> &ge; 80% · <b>Hoàn thành:</b> &ge; 90%<br>
                            • <b>BTVN nộp đúng hạn:</b> &gt; 80% (Quỹ quyết tâm)
                        </div>
                    </div>

                    <!-- Card 4: ACTION -->
                    <div style="background: #FFFFFF; border: 1px solid rgba(198, 40, 40, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-calendar-check' style="color: var(--danger); font-size: 1rem; vertical-align: middle;"></i> 4. TIẾN ĐỘ TRỌNG TÂM</span>
                            <span style="font-size: 0.7rem; background: rgba(198,40,40,0.12); color: var(--danger); padding: 2px 8px; border-radius: 4px; font-weight: 700;">Mục tiêu tháng 10</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                            • <b>Tuyển sinh:</b> Đẩy mạnh lớp Sơ cấp, Trung cấp & TOPIK 3-4<br>
                            • <b>Upsell:</b> Chăm sóc 7 lớp kết khóa (104 HV), chỉ tiêu 12 đơn Up<br>
                            • <b>Công nợ & CRM:</b> Thu dứt điểm đơn cọc & 100% Data nhiệt lên DotB
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div style="background: var(--bg-panel); border: 1.5px solid rgba(212, 175, 55, 0.35); padding: 18px 22px; border-radius: var(--card-radius); box-shadow: var(--glass-shadow); margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(121, 85, 72, 0.12); padding-bottom: 10px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="background: var(--primary); color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: 800; font-size: 0.74rem; letter-spacing: 0.6px;">THÁNG 09/2026</span>
                    <h3 style="margin: 0; font-size: 1rem; font-weight: 800; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.2px;">
                        <i class='bx bxs-bullseye' style="color: var(--primary);"></i> BỨC TRANH MỤC TIÊU & CHỈ SỐ THÁNG 9
                    </h3>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px;">
                <!-- Card 1: SALE -->
                <div style="background: #FFFFFF; border: 1px solid rgba(212, 175, 55, 0.25); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-dollar-circle' style="color: var(--primary); font-size: 1rem; vertical-align: middle;"></i> 1. SALE (300M)</span>
                        <span style="font-size: 0.7rem; background: rgba(212,175,55,0.15); color: #8D6E63; padding: 2px 8px; border-radius: 4px; font-weight: 700;">44 New + 10 Up</span>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                        • <b>Khánh Linh:</b> 150.000.000 VNĐ (22 New + 5 Up)<br>
                        • <b>Hồng Thơm:</b> 150.000.000 VNĐ (22 New + 5 Up)<br>
                        • <i>AOV mục tiêu: 5.56M / đơn</i>
                    </div>
                </div>

                <!-- Card 2: MKT -->
                <div style="background: #FFFFFF; border: 1px solid rgba(21, 101, 192, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-line-chart' style="color: var(--info); font-size: 1rem; vertical-align: middle;"></i> 2. MKT (Huyền)</span>
                        <span style="font-size: 0.7rem; background: rgba(21,101,192,0.12); color: var(--info); padding: 2px 8px; border-radius: 4px; font-weight: 700;">280 Leads</span>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                        • <b>Leads SĐT:</b> 280 · CPL <b>&lt; 100K</b> · CP Ads/DT <b>&lt; 15%</b><br>
                        • <b>Fanpage:</b> +100 follow · <b>Cộng đồng:</b> +300 TV<br>
                        • <b>Livestream:</b> C Thuý & Minji TB <b>&gt; 30 mắt/buổi</b>
                    </div>
                </div>

                <!-- Card 3: QLCL -->
                <div style="background: #FFFFFF; border: 1px solid rgba(46, 125, 50, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-award' style="color: var(--success); font-size: 1rem; vertical-align: middle;"></i> 3. QLCL (Admin)</span>
                        <span style="font-size: 0.7rem; background: rgba(46,125,50,0.12); color: var(--success); padding: 2px 8px; border-radius: 4px; font-weight: 700;">5 Lớp Kết Khóa</span>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                        • <b>Hài lòng CSAT:</b> &ge; 4.5/5 · <b>Đạt chuẩn:</b> &ge; 85%<br>
                        • <b>Chuyên cần:</b> &ge; 80% · <b>Hoàn thành:</b> &ge; 90%<br>
                        • <b>BTVN nộp đúng hạn:</b> &gt; 80%
                    </div>
                </div>

                <!-- Card 4: ACTION -->
                <div style="background: #FFFFFF; border: 1px solid rgba(198, 40, 40, 0.2); border-radius: 10px; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; font-size: 0.82rem; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.3px;"><i class='bx bx-calendar-check' style="color: var(--danger); font-size: 1rem; vertical-align: middle;"></i> 4. TIẾN ĐỘ TRỌNG TÂM</span>
                        <span style="font-size: 0.7rem; background: rgba(198,40,40,0.12); color: var(--danger); padding: 2px 8px; border-radius: 4px; font-weight: 700;">Mục tiêu tuần</span>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.75;">
                        • <b>Lớp TOPIK34K114ON:</b> Khai giảng 08/9 (Vũ Dần + Minji)<br>
                        • <b>Chính sách CS-01:</b> Cọc sớm (1-10/9) tặng PXPA (300K)<br>
                        • <b>Upsell:</b> Chăm sóc học viên kết khóa, chỉ tiêu 10 đơn Up
                    </div>
                </div>
            </div>
        </div>
    `;
}


function renderStudentFeedback() {
    const tbody = document.getElementById('student-feedback-list');
    if (!tbody) return;

    // Lấy dữ liệu thật từ Google Sheet
    let realFeedbacks = DASHBOARD_DATA.feedbacks || [];
    // Gộp thêm dữ liệu từ LocalStorage (cho các feedback vừa mới gửi xong)
    let mockFeedbacks = JSON.parse(localStorage.getItem('hikorean_feedbacks') || '[]');

    // Ở đây ta cộng dồn cả 2 nguồn để đảm bảo "đủ các lớp"
    let allFeedbacks = [...realFeedbacks];

    // Thêm các feedback từ mock mà chưa có trong real (hoặc cứ thêm hết rồi group)
    mockFeedbacks.forEach(m => {
        // Chỉ thêm nếu feedback này thuộc tháng đang chọn
        // Lưu ý: mock shortcut save date as DD/MM/YYYY
        if (isFromTargetMonth(m.date)) {
            allFeedbacks.push(m);
        }
    });

    // Aggregate by class
    let classMap = {};
    allFeedbacks.forEach(f => {
        let cls = f.class || 'Lớp Khác';
        if (!classMap[cls]) {
            classMap[cls] = {
                teacher: f.teacher || '---',
                count5: 0,
                count4: 0,
                totalScores: 0,
                reviewCount: 0,
                latestTimestamp: 0
            };
        }

        let avg = parseFloat(f.overall);
        if (avg >= 4.5) classMap[cls].count5++;
        else if (avg >= 3.5) classMap[cls].count4++;

        classMap[cls].totalScores += avg;
        classMap[cls].reviewCount++;

        // Cập nhật ngày gần nhất để sort (dùng logic parse tay để tránh lỗi trình duyệt)
        const dateParts = f.date.split('/');
        if (dateParts.length >= 3) {
            const ts = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]).getTime();
            if (!isNaN(ts) && ts > classMap[cls].latestTimestamp) {
                classMap[cls].latestTimestamp = ts;
            }
        }
    });

    // Chuyển sang array và sort theo thời gian mới nhất
    let classesArr = Object.keys(classMap).map(k => ({ id: k, ...classMap[k] }));
    classesArr.sort((a, b) => b.latestTimestamp - a.latestTimestamp);

    if (classesArr.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; color:var(--text-muted); font-style:italic; padding: 20px;">
                    Chưa có lớp nào thực hiện khảo sát trong tháng này.
                </td>
            </tr>
        `;
        return;
    }

    // Cập nhật tiêu đề với tổng số lớp
    const titleEl = document.getElementById('feedback-title');
    if (titleEl) {
        titleEl.innerHTML = `<i class='bx bxs-star' style="color: #F2C94C;"></i> PHẢN HỒI (${classesArr.length} Lớp)`;
    }

    tbody.innerHTML = classesArr.map(c => {
        let avgScore = (c.totalScores / c.reviewCount).toFixed(1);
        let color = avgScore >= 4.5 ? 'var(--primary)' : (avgScore >= 3.5 ? 'var(--warning)' : 'var(--danger)');
        return `
            <tr>
                <td><span class="badge badge-growth">${c.id}</span></td>
                <td>${c.teacher}</td>
                <td style="font-weight:bold; color:var(--primary); text-align:center;">${c.count5}</td>
                <td style="font-weight:bold; color:var(--warning); text-align:center;">${c.count4}</td>
                <td style="color:${color}; font-weight:bold; text-align:center;">${avgScore} <i class='bx bxs-star'></i></td>
                <td style="text-align:center;">${c.reviewCount} HV</td>
            </tr>
        `;
    }).join('');
}


function renderOKRs() {
    const list = document.getElementById('okr-list');
    if (!list) return;
    list.innerHTML = DASHBOARD_DATA.okrs.map(okr => `
        <div class="okr-item-v2" style="margin-bottom:28px;">
            <div style="font-weight:700; font-size:0.85rem; color:var(--primary); margin-bottom:12px;">${okr.objective}</div>
            ${okr.krs.map(kr => `
                <div style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:6px;">
                        <span>${kr.name}</span>
                        <span style="font-weight:700">${kr.current} / ${kr.target} ${kr.unit}</span>
                    </div>
                    <div class="progress-container" style="height:8px;"><div class="progress-fill" style="width:${kr.progress}%"></div></div>
                </div>
            `).join('')}
        </div>
    `).join('');
}

function renderBSCTable() {
    const d = DASHBOARD_DATA;
    const tbody = document.getElementById('summary-metrics');
    if (!tbody) return;
    const bscSelector = document.getElementById('monthSelector');
    const isDec = bscSelector && bscSelector.value === "12-2026";
    const items = [
        { kpi: 'Doanh thu thuần', actual: formatCurrency(d.summary.totalRevenue), target: formatCurrency(d.summary.revenueGoal), status: d.summary.totalRevenue >= d.summary.revenueGoal ? 'process' : 'finance' },
        { kpi: 'Tỉ suất MKT/DT (Ads)', actual: `${d.summary.mktCostRatio}% (CP: ${(d.summary.mktCost / 1000000).toFixed(1)}M / DT New: ${(d.summary.totalMktAdsRevenue / 1000000).toFixed(1)}M)`, target: `< ${d.summary.mktTarget}%`, status: (d.summary.mktCostRatio === "∞" || parseFloat(d.summary.mktCostRatio) > d.summary.mktTarget) ? 'finance' : 'process' },
        { kpi: 'Tỉ suất GV/DT', actual: `${d.summary.teacherCostRatio}%`, target: isDec ? '≤ 25%' : '20-25%', status: 'process' },
        { kpi: 'Điểm CSAT', actual: d.growth.avgSatisfaction, target: '> 4.5', status: 'growth' },
        { kpi: 'Chốt đơn / Inbox', actual: `${d.customer.funnel.conversionRate}%`, target: '> 10%', status: 'process' }
    ];
    tbody.innerHTML = items.map(i => `
        <tr>
            <td>${i.kpi}</td>
            <td style="font-weight:700">${i.actual}</td>
            <td style="color:var(--text-muted)">${i.target}</td>
            <td><span class="badge badge-${i.status}">${i.actual !== '0' && i.actual !== '0%' ? 'Updated' : 'Waiting'}</span></td>
        </tr>
    `).join('');
}

function renderFunnel() {
    const f = DASHBOARD_DATA.customer.funnel || {};
    const container = document.getElementById('funnel-container');
    if (!container) return;

    const targetOrders = f.targetOrders || 67;
    const orderProgress = Math.min(100, Math.round((f.totalOrders / targetOrders) * 100));
    const orderColor = orderProgress >= 80 ? 'var(--success)' : (orderProgress >= 50 ? 'var(--warning)' : 'var(--danger)');

    const targetNewRevStr = formatCurrency(f.targetNewRevenue || 394000000);

    container.innerHTML = `
        <!-- Top 2-Column Revenue & Order Progress -->
        <div style="display:grid; grid-template-columns: 1fr 1.1fr; gap: 8px; margin-bottom: 10px;">
            <div style="background:rgba(242,201,76,0.12); padding: 8px 10px; border-radius: 8px; border:1px solid rgba(242,201,76,0.25);">
                <div style="font-size:0.65rem; color:var(--text-muted); font-weight:600;">Mục tiêu DT New</div>
                <div style="font-size:1.05rem; font-weight:900; color:var(--primary); margin-top:2px;">${targetNewRevStr}</div>
            </div>
            <div style="background:rgba(242,201,76,0.18); padding: 8px 10px; border-radius: 8px; border:1px solid rgba(242,201,76,0.3);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="font-size:0.65rem; color:var(--text-muted); font-weight:600;">Đơn New / Mục tiêu</div>
                    <div style="font-size:0.8rem; font-weight:900; color:${orderColor};">${orderProgress}%</div>
                </div>
                <div style="font-size:1.05rem; font-weight:900; color:${orderColor}; margin-top:2px;">${f.totalOrders} <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">/ ${targetOrders} HV</span></div>
            </div>
        </div>

        <!-- Quick 4 Mini Chips Bar -->
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px;">
            <div style="background:rgba(0,0,0,0.03); padding: 6px 8px; border-radius: 6px; border:1px solid rgba(0,0,0,0.06); text-align:center;">
                <div style="font-size:0.6rem; color:var(--text-muted);">DT Ads</div>
                <div style="font-size:0.75rem; font-weight:800; color:var(--success);">${formatCurrency(DASHBOARD_DATA.summary.totalMktAdsRevenue || 0)}</div>
            </div>
            <div style="background:rgba(0,0,0,0.03); padding: 6px 8px; border-radius: 6px; border:1px solid rgba(0,0,0,0.06); text-align:center;">
                <div style="font-size:0.6rem; color:var(--text-muted);">CP Ads</div>
                <div style="font-size:0.75rem; font-weight:800; color:var(--warning);">${((DASHBOARD_DATA.summary.mktCost || 0) / 1000000).toFixed(1)}M <span style="font-size:0.6rem; color:var(--danger);">(${DASHBOARD_DATA.summary.mktCostRatio}%)</span></div>
            </div>
            <div style="background:rgba(0,0,0,0.03); padding: 6px 8px; border-radius: 6px; border:1px solid rgba(0,0,0,0.06); text-align:center;">
                <div style="font-size:0.6rem; color:var(--text-muted);">Leads SĐT</div>
                <div style="font-size:0.75rem; font-weight:800; color:var(--info);">${f.totalLeads || 0} SĐT</div>
            </div>
            <div style="background:rgba(0,0,0,0.03); padding: 6px 8px; border-radius: 6px; border:1px solid rgba(0,0,0,0.06); text-align:center;">
                <div style="font-size:0.6rem; color:var(--text-muted);">Chốt Inbox</div>
                <div style="font-size:0.75rem; font-weight:800; color:var(--warning);">${f.conversionRate || 0}%</div>
            </div>
        </div>
    `;

    renderMktKpiTable();
}

function renderMktKpiTable() {
    const tbody = document.getElementById('mkt-kpi-table-body');
    if (!tbody) return;

    const selector = document.getElementById('monthSelector');
    const selectedMonth = selector ? selector.value : "11-2026";
    const isSep = (selectedMonth === "09-2026");
    const isOct = (selectedMonth === "10-2026");
    const isNov = (selectedMonth === "11-2026");
    const isDec = (selectedMonth === "12-2026");
    const isSepOrOct = isSep || isOct;

    const f = DASHBOARD_DATA.customer.funnel || {};
    const mktData = f.totalData || 0;
    const mktLeads = f.totalLeads || 0;
    const dataToLeadRate = mktData > 0 ? (mktLeads / mktData * 100) : 0;
    const mktCost = DASHBOARD_DATA.summary.mktCost || 0;
    const mktCostRatioVal = parseFloat(DASHBOARD_DATA.summary.mktCostRatio) || 0;
    const mktCostTarget = (isSepOrOct || isNov || isDec) ? 15 : 12;
    const isMktCostRatioValid = DASHBOARD_DATA.summary.mktCostRatio !== "∞" && mktCostRatioVal > 0 && mktCostRatioVal <= mktCostTarget;

    // T12: 160 SĐT Ads | T11: 180 | T9-T10: 280 | còn lại: 334
    const targetLeads = isDec ? 160 : (isNov ? 180 : (isSepOrOct ? 280 : 334));
    const leadProgress = Math.round((mktLeads / targetLeads) * 100);

    const cpl = mktLeads > 0 ? Math.round(mktCost / mktLeads) : 0;
    const cplTarget = (isSepOrOct || isNov || isDec) ? 100000 : 120000;
    const isCplValid = cpl > 0 && cpl <= cplTarget;

    // 2. Chuyển đổi SĐT (T12: 40% | T11: 50% | còn lại: 60%)
    const leadConvTarget = isDec ? 40 : (isNov ? 50 : 60);
    const leadRateProgress = Math.round((dataToLeadRate / leadConvTarget) * 100);

    // Update Social Chips
    const mktFB = document.getElementById('mktFB');
    const fbTarget = (isNov || isDec) ? 500 : (isSep ? 100 : 300);
    if (mktFB) mktFB.textContent = `${DASHBOARD_DATA.growth.fbFollowers || 0} / ${fbTarget}`;

    const mktGroup = document.getElementById('mktGroup');
    const groupTarget = (isNov || isDec) ? 1200 : (isOct ? 1000 : (isSep ? 300 : 500));
    if (mktGroup) mktGroup.textContent = `${DASHBOARD_DATA.growth.congDongMembers || 0} / ${groupTarget}`;

    // 5. Livestream stats (T12 không có chỉ tiêu Livestream nên ẩn dòng này)
    const liveAvg = DASHBOARD_DATA.growth.livestreamViewsAvg || 0;
    let liveActualText = 'C Thuý và C Minji';
    let liveProgressHtml = '<span style="color: var(--text-muted); font-weight: 600; font-size: 0.75rem;">--</span>';
    if (liveAvg > 0) {
        liveActualText = `${liveAvg} mắt/buổi`;
        const liveProgressPct = Math.round((liveAvg / 30) * 100);
        const liveColor = liveProgressPct >= 100 ? 'var(--success)' : 'var(--warning)';
        liveProgressHtml = `<span style="color: ${liveColor}; font-weight: 800; font-size: 0.78rem;">${liveProgressPct}%</span>`;
    }

    const liveRowHtml = isDec ? '' : `
        <tr style="background: rgba(0, 0, 0, 0.02); vertical-align: middle;">
            <td style="padding: 8px 10px; font-weight: 700; color: var(--text-main); font-size: 0.78rem; white-space: nowrap;"><i class='bx bx-video' style="color:var(--info);"></i> 5. Livestream (C Thuý & Minji)</td>
            <td style="padding: 8px 6px; text-align: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 600;">&gt; 30 mắt/buổi</td>
            <td style="padding: 8px 6px; text-align: center; font-weight: 700; color: var(--text-main); font-size: 0.78rem;">${liveActualText}</td>
            <td style="padding: 8px 10px; text-align: right;">${liveProgressHtml}</td>
        </tr>`;

    tbody.innerHTML = `
        <tr style="background: rgba(0, 0, 0, 0.02); vertical-align: middle;">
            <td style="padding: 8px 10px; font-weight: 700; color: var(--text-main); font-size: 0.78rem; white-space: nowrap;"><i class='bx bx-phone-call' style="color:var(--info);"></i> 1. Tổng Leads (SĐT) Ads</td>
            <td style="padding: 8px 6px; text-align: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 600;">${targetLeads} Leads</td>
            <td style="padding: 8px 6px; text-align: center; font-weight: 800; color: var(--info); font-size: 0.78rem;">${mktLeads} Leads</td>
            <td style="padding: 8px 10px; text-align: right;"><span style="color: ${leadProgress>=100?'var(--success)':'var(--warning)'}; font-weight: 800; font-size: 0.78rem;">${leadProgress}%</span></td>
        </tr>
        <tr style="background: rgba(0, 0, 0, 0.02); vertical-align: middle;">
            <td style="padding: 8px 10px; font-weight: 700; color: var(--text-main); font-size: 0.78rem; white-space: nowrap;"><i class='bx bx-coin' style="color:var(--warning);"></i> 2. Chi phí / Lead (CPL)</td>
            <td style="padding: 8px 6px; text-align: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 600;">&lt; ${cplTarget.toLocaleString('vi-VN')} đ</td>
            <td style="padding: 8px 6px; text-align: center; font-weight: 800; color: ${isCplValid ? 'var(--success)' : 'var(--warning)'}; font-size: 0.78rem;">${cpl > 0 ? cpl.toLocaleString('vi-VN') + ' đ' : '--'}</td>
            <td style="padding: 8px 10px; text-align: right;"><span class="badge badge-${isCplValid ? 'process' : 'warning'}" style="font-size: 0.72rem; padding: 3px 10px; font-weight: 800;">${cpl > 0 ? (isCplValid ? 'Đạt' : 'Cao') : '--'}</span></td>
        </tr>
        <tr style="background: rgba(0, 0, 0, 0.02); vertical-align: middle;">
            <td style="padding: 8px 10px; font-weight: 700; color: var(--text-main); font-size: 0.78rem; white-space: nowrap;"><i class='bx bx-dollar-circle' style="color:var(--danger);"></i> 3. Tỉ lệ CP Ads / DT New</td>
            <td style="padding: 8px 6px; text-align: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 600;">&le; ${mktCostTarget}%</td>
            <td style="padding: 8px 6px; text-align: center; font-weight: 800; color: var(--danger); font-size: 0.78rem;">${DASHBOARD_DATA.summary.mktCostRatio}%</td>
            <td style="padding: 8px 10px; text-align: right;"><span class="badge badge-${isMktCostRatioValid ? 'process' : 'danger'}" style="font-size: 0.72rem; padding: 3px 10px; font-weight: 800;">${isMktCostRatioValid ? 'Đạt' : 'Vượt'}</span></td>
        </tr>
        <tr style="background: rgba(0, 0, 0, 0.02); vertical-align: middle;">
            <td style="padding: 8px 10px; font-weight: 700; color: var(--text-main); font-size: 0.78rem; white-space: nowrap;"><i class='bx bx-conversation' style="color:var(--primary);"></i> 4. Chuyển đổi Mess &rarr; SĐT</td>
            <td style="padding: 8px 6px; text-align: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 600;">&ge; ${leadConvTarget}%</td>
            <td style="padding: 8px 6px; text-align: center; font-weight: 800; color: var(--warning); font-size: 0.78rem;">${dataToLeadRate.toFixed(1)}%</td>
            <td style="padding: 8px 10px; text-align: right;"><span style="color: ${leadRateProgress>=100?'var(--success)':'var(--warning)'}; font-weight: 800; font-size: 0.78rem;">${leadRateProgress}%</span></td>
        </tr>
        ${liveRowHtml}
    `;
}

function renderFinishedClasses() {
    const tbody = document.getElementById('compliance-table');
    if (!tbody) return;
    const classes = DASHBOARD_DATA.process.finishedClasses || [];
    const upsellByClass = DASHBOARD_DATA.process.upsellByClass || {};

    tbody.innerHTML = classes.map(c => {
        let upInfo = upsellByClass[c.id];
        let upRate = '0%';
        if (upInfo && upInfo.total > 0) {
            upRate = Math.round((upInfo.up / upInfo.total) * 100) + '%';
        }
        return `
        <tr>
            <td style="font-weight:700;">
                <div style="display:flex; align-items:center; gap:8px;">
                    ${c.id}
                    <button onclick="copyFeedbackLink('${c.id}', '${c.teacher}')" title="Copy Link Feedback" style="background:var(--primary-glow); border:none; color:var(--primary); cursor:pointer; padding:4px 6px; border-radius:4px; font-size:1.1rem; display:flex; align-items:center;"><i class='bx bx-copy'></i></button>
                </div>
            </td>
            <td style="text-align:center;">${c.students}</td>
            <td style="text-align:center; font-weight:700; color:var(--warning);">${upRate}</td>
            <td style="color:var(--danger); font-weight:700;">${c.passRate}</td>
            <td style="font-weight:700; color:var(--info); text-align:right;">${c.attendance}</td>
        </tr>
    `}).join('');
}

// Global copy logic for Feedback Link
window.copyFeedbackLink = function (classId, teacher) {
    const baseUrl = window.location.href.split('?')[0].replace(/index\.html|v5\.html/, '');
    const url = `${baseUrl}student-feedback.html?class=${encodeURIComponent(classId)}&teacher=${encodeURIComponent(teacher)}`;
    navigator.clipboard.writeText(url).then(() => {
        alert(`Đã Copy link Khảo sát dành riêng cho lớp ${classId} để gửi vào Zalo!\\nLink:\\n${url}`);
    }).catch(err => {
        console.error('Copy failed', err);
        prompt("Copy bằng tay link Khảo sát sau:", url);
    });
};

function renderSalesList() {
    const tbody = document.getElementById('sales-detail-list');
    if (!tbody) return;
    const stats = DASHBOARD_DATA.financial.saleStats || {};
    const selector = document.getElementById('monthSelector');
    const selectedMonth = selector ? selector.value : "11-2026";

    let targetAOV = 5880000;
    let targetMap = {};

    if (selectedMonth === "12-2026") {
        // T12: AOV New 5.88tr, Up 3tr (không xét AOV riêng từng người). Trâm: 17 HV Up. 3 Sale: 10 Up chung, chưa chia từng người.
        targetAOV = 5880000;
        targetMap = {
            'Khánh Linh': { rev: 150000000, new: 0, up: 0, skipAOV: true },
            'Hồng Thơm': { rev: 150000000, new: 0, up: 0, skipAOV: true },
            'Minh Anh': { rev: 100000000, new: 0, up: 0, skipAOV: true },
            'Trâm': { rev: 50000000, new: 0, up: 17, skipAOV: true }
        };
    } else if (selectedMonth === "11-2026") {
        targetAOV = 5880000;
        targetMap = {
            'Khánh Linh': { rev: 150000000, new: 21, up: 6 },
            'Hồng Thơm': { rev: 150000000, new: 21, up: 6 },
            'Minh Anh': { rev: 100000000, new: 17, up: 0 }
        };
    } else if (selectedMonth === "08-2026") {
        targetAOV = 5880000;
        targetMap = {
            'Khánh Linh': { rev: 150000000, new: 23, up: 3 },
            'Hồng Thơm': { rev: 150000000, new: 23, up: 3 },
            'Khánh Hạ': { rev: 80000000, new: 14, up: 0 },
            'Thu Thủy': { rev: 40000000, new: 7, up: 0 }
        };
    } else if (selectedMonth === "10-2026") {
        targetAOV = 5555555;
        targetMap = {
            'Khánh Linh': { rev: 150000000, new: 22, up: 5 },
            'Hồng Thơm': { rev: 150000000, new: 22, up: 5 },
            'Minh Anh': { rev: 75000000, new: 11, up: 2 }
        };
    } else {
        targetAOV = 5555555;
        targetMap = {
            'Khánh Linh': { rev: 150000000, new: 22, up: 5 },
            'Hồng Thơm': { rev: 150000000, new: 22, up: 5 }
        };
    }

    // Sometimes the name is 'Thu Thuỷ' or 'Thuỷ' or 'Thủy'
    // Let's normalize stats keys before rendering
    let normalizedStats = {};
    Object.keys(stats).forEach(k => {
        let newKey = k;
        if (k.includes('Thuỷ') || k.includes('Thủy')) newKey = 'Thu Thủy';
        else if (k.includes('Khánh Hạ') || k.includes('Hạ')) newKey = 'Khánh Hạ';
        else if (k.includes('Minh Ngọc')) newKey = 'Minh Ngọc';
        else if (k.includes('Thơm')) newKey = 'Hồng Thơm';
        else if (k.includes('Linh')) newKey = 'Khánh Linh';
        else if (k.includes('Trâm') || k.includes('Tram')) newKey = 'Trâm';

        if (!normalizedStats[newKey]) normalizedStats[newKey] = { rev: 0, newCount: 0, upCount: 0 };
        normalizedStats[newKey].rev += stats[k].rev || 0;
        normalizedStats[newKey].newCount += stats[k].newCount || 0;
        normalizedStats[newKey].upCount += stats[k].upCount || 0;
    });

    // Merge default targetMap keys to ensure they appear
    Object.keys(targetMap).forEach(k => {
        if (!normalizedStats[k]) normalizedStats[k] = { rev: 0, newCount: 0, upCount: 0 };
    });

    const sorted = Object.entries(normalizedStats)
        .filter(([name, s]) => s.rev > 0 || targetMap[name]) // Only show active sales or those with targets
        .sort((a, b) => b[1].rev - a[1].rev);

    tbody.innerHTML = sorted.map(([name, s]) => {
        const t = targetMap[name] || { rev: 100000000, new: 0, up: 0 };
        const revProgress = Math.min(100, Math.round((s.rev / t.rev) * 100));

        const totalOrders = s.newCount + s.upCount;
        const totalTargetOrders = t.new + t.up;
        const actualAOV = totalOrders > 0 ? Math.round(s.rev / totalOrders) : 0;
        const actualAOVInM = totalOrders > 0 ? (s.rev / totalOrders / 1000000).toFixed(2) : '0.00';

        const isRevDone = s.rev >= t.rev;
        const isAOVDone = t.skipAOV ? true : actualAOV >= targetAOV;
        const isKPIDone = isRevDone && isAOVDone;

        let statusText = 'Chưa đạt ⏳';
        let statusStyle = 'background: rgba(239, 83, 80, 0.15); color: #EF5350; border: 1px solid rgba(239, 83, 80, 0.3);';
        if (isKPIDone) {
            statusText = 'ĐẠT 🏆';
            statusStyle = 'background: rgba(76, 175, 80, 0.2); color: #81C784; border: 1px solid rgba(76, 175, 80, 0.4);';
        } else if (isRevDone && !isAOVDone) {
            statusText = 'Thiếu AOV ⚠️';
            statusStyle = 'background: rgba(255, 152, 0, 0.2); color: #FFB74D; border: 1px solid rgba(255, 152, 0, 0.4);';
        }

        let aovStyle = (actualAOV >= targetAOV)
            ? 'background: rgba(76, 175, 80, 0.15); color: #81C784; border: 1px solid rgba(76, 175, 80, 0.3);'
            : (actualAOV > 0
                ? 'background: rgba(255, 152, 0, 0.15); color: #FFB74D; border: 1px solid rgba(255, 152, 0, 0.3);'
                : 'background: rgba(255,255,255,0.05); color: var(--text-muted); border: 1px solid rgba(255,255,255,0.1);');

        const hvTargetHtml = totalTargetOrders > 0
            ? `<span style="font-weight: 500; font-size: 0.72rem; color: var(--text-muted);">/ ${totalTargetOrders} HV</span>`
            : `<span style="font-weight: 500; font-size: 0.72rem; color: var(--text-muted);">HV</span>`;
        const newChip = t.new > 0 ? `New ${s.newCount}/${t.new}` : `New ${s.newCount}`;
        const upChip = t.up > 0 ? `Up ${s.upCount}/${t.up}` : `Up ${s.upCount}`;
        const aovTargetHtml = t.skipAOV ? (selectedMonth === "12-2026" ? `<div style="font-size: 0.62rem; color: var(--text-muted); margin-top: 2px;">New 5.88M · Up 3M</div>` : '') : `<div style="font-size: 0.62rem; color: var(--text-muted); margin-top: 2px;">Target ${(targetAOV / 1000000).toFixed(2)}M</div>`;

        return `
        <tr style="background: rgba(255, 255, 255, 0.02); transition: background 0.2s;">
            <td style="padding: 10px; vertical-align: middle; width: 22%;">
                <div style="font-weight: 700; font-size: 0.82rem; color: var(--text-main);">${name}</div>
            </td>

            <td style="padding: 10px; vertical-align: middle; width: 24%;">
                <div style="display:flex; justify-content:space-between; align-items:baseline; font-size: 0.78rem; font-weight: 700; color: var(--text-main);">
                    <span>${(s.rev / 1000000).toFixed(1)}M <span style="font-weight: 400; font-size: 0.68rem; color: var(--text-muted);">/ ${(t.rev / 1000000).toFixed(0)}M</span></span>
                    <span style="font-size: 0.7rem; color: ${revProgress >= 100 ? '#81C784' : 'var(--primary)'}; font-weight: 700;">${revProgress}%</span>
                </div>
                <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; margin-top: 4px; overflow: hidden;">
                    <div style="width: ${revProgress}%; height: 100%; background: ${revProgress >= 100 ? '#81C784' : 'var(--primary)'}; border-radius: 2px;"></div>
                </div>
            </td>

            <td style="padding: 10px; text-align: center; vertical-align: middle; width: 22%;">
                <div style="font-size: 0.8rem; font-weight: 800; color: var(--text-main);">
                    ${totalOrders} ${hvTargetHtml}
                </div>
                <div style="display: flex; justify-content: center; gap: 6px; font-size: 0.64rem; color: var(--text-muted); margin-top: 3px;">
                    <span style="background: rgba(255,255,255,0.05); padding: 1px 5px; border-radius: 4px;">${newChip}</span>
                    <span style="background: rgba(255,255,255,0.05); padding: 1px 5px; border-radius: 4px;">${upChip}</span>
                </div>
            </td>

            <td style="padding: 10px; text-align: center; vertical-align: middle; width: 17%;">
                <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700; ${aovStyle}">${actualAOVInM}M</span>
                ${aovTargetHtml}
            </td>

            <td style="padding: 10px; text-align: right; vertical-align: middle; width: 15%;">
                <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 800; ${statusStyle}">${statusText}</span>
            </td>
        </tr>
        `;
    }).join('');
}
function renderEngagementList() {
    const tbody = document.getElementById('sales-engagement-list');
    if (!tbody) return;
    const engagement = DASHBOARD_DATA.process.saleEngagement || {};

    // Sort by total deep leads descending
    const sorted = Object.entries(engagement).sort((a, b) => b[1].deepLeads - a[1].deepLeads);

    tbody.innerHTML = sorted.map(([name, e]) => `
        <tr>
            <td style="font-weight:600;">${name}</td>
            <td style="text-align:center; font-weight:800; color:var(--info);">${e.interaction || 0}</td>
            <td style="text-align:right; font-weight:800; color:var(--warning);">${e.deepLeads || 0}</td>
        </tr>
    `).join('');
}

function renderCourseList() {
    const container = document.getElementById('course-list');
    if (!container) return;
    const courseData = DASHBOARD_DATA.financial.revenueByCourse || {};
    const sorted = Object.entries(courseData).sort((a, b) => b[1] - a[1]);

    container.innerHTML = sorted.slice(0, 3).map(([name, val]) => `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-size:0.8rem;">
            <span style="font-weight:600; color:var(--text-main)">${name}</span>
            <span style="font-weight:700; color:var(--info)">${(val / 1000000).toFixed(1)}M</span>
        </div>
    `).join('');
}

function renderRaceCards() {
    const container = document.getElementById('race-container');
    if (!container) return;

    const selector = document.getElementById('monthSelector');
    const selectedMonth = selector ? selector.value : "11-2026";

    let targets = [];
    let targetAOVVal = 5.88;

    if (selectedMonth === "12-2026") {
        targetAOVVal = 5.88;
        targets = [
            { name: 'Khánh Linh', goal: 150000000, newGoal: 0, upGoal: 0 },
            { name: 'Hồng Thơm', goal: 150000000, newGoal: 0, upGoal: 0 },
            { name: 'Minh Anh', goal: 100000000, newGoal: 0, upGoal: 0 }
        ];
    } else if (selectedMonth === "11-2026") {
        targetAOVVal = 5.88;
        targets = [
            { name: 'Khánh Linh', goal: 150000000, newGoal: 21, upGoal: 6 },
            { name: 'Hồng Thơm', goal: 150000000, newGoal: 21, upGoal: 6 },
            { name: 'Minh Anh', goal: 100000000, newGoal: 17, upGoal: 0 }
        ];
    } else if (selectedMonth === "08-2026") {
        targetAOVVal = 5.88;
        targets = [
            { name: 'Khánh Linh', goal: 150000000, newGoal: 23, upGoal: 3 },
            { name: 'Hồng Thơm', goal: 150000000, newGoal: 23, upGoal: 3 },
            { name: 'Khánh Hạ', goal: 80000000, newGoal: 14, upGoal: 0 },
            { name: 'Thu Thủy', goal: 40000000, newGoal: 7, upGoal: 0 }
        ];
    } else if (selectedMonth === "10-2026") {
        targetAOVVal = 5.56;
        targets = [
            { name: 'Khánh Linh', goal: 150000000, newGoal: 22, upGoal: 5 },
            { name: 'Hồng Thơm', goal: 150000000, newGoal: 22, upGoal: 5 },
            { name: 'Minh Anh', goal: 75000000, newGoal: 11, upGoal: 2 }
        ];
    } else {
        targetAOVVal = 5.56;
        targets = [
            { name: 'Khánh Linh', goal: 150000000, newGoal: 22, upGoal: 5 },
            { name: 'Hồng Thơm', goal: 150000000, newGoal: 22, upGoal: 5 }
        ];
    }
    const dailyTarget = 5000000;
    const stats = DASHBOARD_DATA.financial.saleStats || {};

    let dateText = 'nay';
    if (DASHBOARD_DATA.financial.latestDate) {
        let rawDate = DASHBOARD_DATA.financial.latestDate;

        // Handle YYYY-MM-DD or MM-DD (from substring 5,10)
        if (rawDate.includes('-')) {
            let parts = rawDate.split('-');
            if (parts.length === 2) {
                // MM-DD -> DD/MM
                dateText = `${parseInt(parts[1])}/${parseInt(parts[0])}`;
            } else if (parts.length >= 3) {
                // YYYY-MM-DD -> DD/MM
                dateText = `${parseInt(parts[2])}/${parseInt(parts[1])}`;
            }
        }
        // Handle DD/MM/YYYY
        else if (rawDate.includes('/')) {
            let parts = rawDate.split('/');
            if (parts.length >= 2) {
                dateText = `${parseInt(parts[0])}/${parseInt(parts[1])}`;
            }
        } else {
            dateText = rawDate;
        }
    }

    // Global Weekly Sprint Banner removed

    let html = '';
    targets.forEach(t => {
        let name = t.name;
        let goalPerSale = t.goal;
        let s = stats[name] || { rev: 0, todayRev: 0, weeklyRev: 0, newCount: 0, upCount: 0 };
        // Fuzzy match for names like "Thơm" vs "Hồng Thơm"
        if (!stats[name]) {
            const fuzzyKey = Object.keys(stats).find(k => k.includes(name) || name.includes(k));
            if (fuzzyKey) s = stats[fuzzyKey];
        }

        let monthProgress = Math.min(100, Math.round((s.rev / goalPerSale) * 100));
        let weeklyProgress = monthProgress;
        let dailyProgress = Math.min(100, Math.round((s.todayRev / dailyTarget) * 100));

        let totalOrders = (s.newCount || 0) + (s.upCount || 0);
        let actualAOV = totalOrders > 0 ? (s.rev / totalOrders / 1000000).toFixed(2) : '0.00';

        let dailyColor = dailyProgress >= 100 ? 'var(--process)' : (dailyProgress >= 50 ? 'var(--warning)' : 'var(--danger)');
        let weeklyColor = weeklyProgress >= 100 ? '#FFD700' : '#FF5252';

        let isWinner = dailyProgress >= 100;
        let badgeHTML = isWinner ? `<span style="color: #FFD700; margin-left:5px; font-size:1rem; text-shadow: 0 0 5px rgba(255,215,0,0.5);" class="bx-tada">🏆</span>` : '';

        // Fire confetti!
        if (isWinner && window.confetti) {
            setTimeout(() => {
                confetti({
                    particleCount: 150,
                    spread: 80,
                    origin: { y: 0.6 },
                    colors: ['#FFD700', '#FFA500', '#00FF7F', '#00BFFF', '#FF1493'],
                    zIndex: 9999
                });
            }, 800 + (Math.random() * 500));
        }

        // Bonus display removed for August 2026

        html += `
            <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.05); ${isWinner ? 'box-shadow: 0 0 15px rgba(255, 215, 0, 0.15); border-color: rgba(255, 215, 0, 0.3);' : ''}">
                <div style="display:flex; justify-content:space-between; margin-bottom: 8px; align-items:center;">
                    <span style="font-weight: 800; color: var(--text-main); font-size: 0.95rem;">${name} ${badgeHTML}</span>
                    <span style="font-weight: 700; color: var(--accent); font-size: 0.85rem;">Tháng: ${(s.rev / 1000000).toFixed(1)}M</span>
                </div>


                <div style="margin-bottom: 8px;">
                    <div style="display:flex; justify-content:space-between; font-size: 0.7rem; color: var(--text-muted); margin-bottom: 3px;">
                        <span>Ngày ${dateText}: <strong style="color:${dailyColor}">${(s.todayRev / 1000000).toFixed(1)}M</strong> / 10M</span>
                        <span>${dailyProgress}%</span>
                    </div>
                    <div class="progress-container" style="height: 5px; margin: 0; background: rgba(0,0,0,0.1);">
                        <div class="progress-fill" style="width: ${dailyProgress}%; background: ${dailyColor};"></div>
                    </div>
                </div>

                <!-- Month Progress bar & AOV Info -->
                <div style="display:flex; justify-content:space-between; font-size: 0.65rem; color: var(--text-muted); padding-top:4px;">
                    <span>Tiến độ DT: ${monthProgress}%</span>
                    <span>AOV: <strong style="color:${actualAOV >= targetAOVVal ? 'var(--process)' : 'var(--danger)'}">${actualAOV}M</strong> / ${targetAOVVal}M</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

let charts = {};
function initCharts() {
    const d = DASHBOARD_DATA;
    const create = (id, type, labels, data, color) => {
        if (charts[id]) charts[id].destroy();
        const ctx = document.getElementById(id);
        if (!ctx || !labels.length) return;

        const isLine = type === 'line';
        let background = color;

        if (isLine) {
            const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 250);
            gradient.addColorStop(0, color + '44');
            gradient.addColorStop(1, color + '00');
            background = gradient;
        }

        charts[id] = new Chart(ctx, {
            type,
            data: {
                labels,
                datasets: [{
                    data,
                    backgroundColor: background,
                    borderColor: color,
                    borderWidth: isLine ? 3 : 1,
                    pointBackgroundColor: color,
                    pointRadius: isLine ? 4 : 0,
                    tension: 0.45,
                    fill: isLine
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: type === 'doughnut', position: 'bottom' },
                    tooltip: {
                        backgroundColor: '#4E342E',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#F2C94C',
                        borderWidth: 1
                    }
                },
                scales: type !== 'doughnut' ? {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(121, 85, 72, 0.05)' },
                        ticks: { color: '#8D6E63', font: { size: 10 } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#8D6E63', font: { size: 10 } }
                    }
                } : {}
            }
        });
    };

    create('revenueTrendChart', 'line', d.financial.dailyRevenue.map(v => v.date), d.financial.dailyRevenue.map(v => v.value), '#C62828');

    create('courseRevenueChart', 'doughnut', Object.keys(d.financial.revenueByCourse), Object.values(d.financial.revenueByCourse),
        ['#1565C0', '#C62828', '#1976D2', '#D32F2F', '#F2C94C', '#4FCC5C', '#9C27B0', '#FF9800', '#795548', '#607D8B']);

    create('salesRevenueChart', 'bar', Object.keys(d.financial.revenueBySale), Object.values(d.financial.revenueBySale), '#1565C0');
}

function formatCurrency(n) {
    return (parseFloat(n) || 0).toLocaleString('vi-VN') + ' đ';
}

