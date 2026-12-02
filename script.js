var tables = [
    { id: 1, name: "Bàn 01", status: "empty" },
    { id: 2, name: "Bàn 02", status: "empty" },
    { id: 3, name: "Bàn 03", status: "empty" }
];

var products = [
    { id: 101, name: "Cà Phê Đen", price: 20000 },
    { id: 102, name: "Cà Phê Sữa", price: 25000 },
    { id: 103, name: "Trà Đào Cam Sả", price: 35000 }
];

var activeTarget = null;
var activeOrders = {};

// ĐĂNG NHẬP CHỈ CẦN TÊN
function handleLogin() {
    var nameInput = document.getElementById('username');
    if (!nameInput) return;
    var name = nameInput.value.trim();
    if (!name) {
        alert("Vui lòng nhập tên của bạn!");
        return;
    }
    document.getElementById('user-display').innerText = name;
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('active');
    renderAll();
}

function logout() {
    var input = document.getElementById('username');
    if (input) input.value = '';
    document.getElementById('main-screen').classList.remove('active');
    document.getElementById('login-screen').classList.add('active');
}

function switchTab(tabName) {
    var tabs = document.querySelectorAll('.tab-content');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
    
    var btns = document.querySelectorAll('.nav-links button');
    for (var j = 0; j < btns.length; j++) btns[j].classList.remove('active');
    
    document.getElementById('tab-' + tabName).classList.add('active');
    document.getElementById('nav-' + tabName).classList.add('active');
    renderAll();
}

function renderAll() {
    renderTables();
    renderMenu();
    renderAdminLists();
    renderCurrentOrder();
}

function renderTables() {
    var grid = document.getElementById('table-grid');
    if (!grid) return;
    grid.innerHTML = '';
    tables.forEach(function(t) {
        var div = document.createElement('div');
        div.className = 'table-card ' + t.status + (activeTarget && activeTarget.id === t.id ? ' selected' : '');
        div.innerText = t.name;
        div.onclick = function() { selectTarget('table', t); };
        grid.appendChild(div);
    });
}

function renderMenu() {
    var grid = document.getElementById('menu-grid');
    if (!grid) return;
    grid.innerHTML = '';
    products.forEach(function(p) {
        var div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <strong>${p.name}</strong>
            <div class="price">${p.price.toLocaleString()} VNĐ</div>
            <input type="text" id="note-${p.id}" placeholder="Ghi chú (đá/đường...)">
            <button onclick="addToOrder(${p.id})">Thêm Vào Đơn</button>
        `;
        grid.appendChild(div);
    });
}

function selectTarget(type, item) {
    if (type === 'table') activeTarget = { type: 'table', id: item.id, name: item.name };
    document.getElementById('current-order-title').innerText = 'Thực Đơn - (' + activeTarget.name + ')';
    renderTables();
    renderCurrentOrder();
}

function selectTakeaway() {
    activeTarget = { type: 'takeaway', id: 'takeaway', name: 'Đơn Mang Về' };
    document.getElementById('current-order-title').innerText = 'Thực Đơn - (Đơn Mang Về)';
    renderTables();
    renderCurrentOrder();
}

function addToOrder(productId) {
    if (!activeTarget) { alert("Vui lòng chọn bàn hoặc Đơn mang về trước!"); return; }
    
    var product = products.find(function(p) { return p.id === productId; });
    var noteInput = document.getElementById('note-' + productId);
    var noteText = noteInput ? noteInput.value.trim() : '';

    var key = activeTarget.type + '-' + activeTarget.id;
    if (!activeOrders[key]) activeOrders[key] = [];
    
    var existingItem = activeOrders[key].find(function(i) { return i.id === product.id && i.note === noteText; });
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        activeOrders[key].push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            note: noteText
        });
    }
    if (noteInput) noteInput.value = '';
    renderCurrentOrder();
}

function renderCurrentOrder() {
    var container = document.getElementById('order-items-list');
    if (!container) return;
    container.innerHTML = '';
    if (!activeTarget) {
        container.innerHTML = '<p style="color:#888; text-align:center; margin-top:20px;">Vui lòng chọn bàn để gọi món</p>';
        document.getElementById('total-price').innerText = '0 VNĐ';
        return;
    }
    var key = activeTarget.type + '-' + activeTarget.id;
    var items = activeOrders[key] || [];
    var total = 0;
    
    items.forEach(function(item) {
        var itemTotal = item.price * item.quantity;
        total += itemTotal;
        var div = document.createElement('div');
        div.className = 'order-item';
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong> x${item.quantity}
                ${item.note ? `<div class="note-text">📝 ${item.note}</div>` : ''}
            </div>
            <span><strong>${itemTotal.toLocaleString()}đ</strong></span>
        `;
        container.appendChild(div);
    });
    document.getElementById('total-price').innerText = total.toLocaleString() + ' VNĐ';
}

function saveOrder() {
    if (!activeTarget || activeTarget.type === 'takeaway') return;
    var key = 'table-' + activeTarget.id;
    if (activeOrders[key] && activeOrders[key].length > 0) {
        var table = tables.find(function(t) { return t.id === activeTarget.id; });
        if (table) table.status = 'occupied'; // Đổi sang XANH LÁ
        renderTables();
        alert("Đã lưu đơn thành công!");
    }
}

function showInvoice() {
    if (!activeTarget) return;
    var key = activeTarget.type + '-' + activeTarget.id;
    var items = activeOrders[key] || [];
    if (items.length === 0) { alert("Đơn hàng đang trống!"); return; }
    var total = 0;
    var detailHtml = '<p><strong>Phân loại:</strong> ' + activeTarget.name + '</p><hr style="margin:8px 0;"><br>';
    items.forEach(function(i) {
        var sub = i.price * i.quantity;
        total += sub;
        detailHtml += `<p>• ${i.name} x${i.quantity} ${i.note ? `(<i>${i.note}</i>)` : ''} = <strong>${sub.toLocaleString()}đ</strong></p>`;
    });
    detailHtml += `<br><hr style="margin:8px 0;"><p style="font-size:16px;"><strong>TỔNG THANH TOÁN: <span style="color:#e74c3c;">${total.toLocaleString()} VNĐ</span></strong></p>`;
    document.getElementById('invoice-detail').innerHTML = detailHtml;
    
    var bankId = "MB", accountNo = "09999999999";
    var qrUrl = "https://img.vietqr.io/image/" + bankId + "-" + accountNo + "-compact2.png?amount=" + total + "&addInfo=Thanh%20toan%20" + encodeURIComponent(activeTarget.name);
    document.getElementById('qr-code-img').src = qrUrl;
    document.getElementById('invoice-modal').classList.add('active');
}

function completePayment() {
    if (activeTarget && activeTarget.type === 'table') {
        var table = tables.find(function(t) { return t.id === activeTarget.id; });
        if (table) table.status = 'empty'; // Trở về ĐỎ
        delete activeOrders['table-' + activeTarget.id];
    } else if (activeTarget && activeTarget.type === 'takeaway') {
        delete activeOrders['takeaway-takeaway'];
    }
    closeModal();
    activeTarget = null;
    document.getElementById('current-order-title').innerText = "Thực Đơn (Chưa chọn bàn)";
    renderAll();
    alert("Thanh toán thành công! Đã giải phóng bàn.");
}

function closeModal() {
    document.getElementById('invoice-modal').classList.remove('active');
}

function renderAdminLists() {
    var tList = document.getElementById('admin-table-list');
    if (!tList) return;
    tList.innerHTML = '';
    tables.forEach(function(t) {
        var li = document.createElement('li');
        li.innerHTML = '<span>' + t.name + ' (' + (t.status === 'empty' ? '🔴 Trống' : '🟢 Có khách') + ')</span><button class="btn-danger" onclick="deleteTable(' + t.id + ')">Xóa Bàn</button>';
        tList.appendChild(li);
    });

    var pList = document.getElementById('admin-product-list');
    if (!pList) return;
    pList.innerHTML = '';
    products.forEach(function(p) {
        var li = document.createElement('li');
        li.innerHTML = '<span>' + p.name + ' - ' + p.price.toLocaleString() + 'đ</span><button class="btn-danger" onclick="deleteProduct(' + p.id + ')">Xóa Món</button>';
        pList.appendChild(li);
    });
}

function addNewTable() {
    var input = document.getElementById('new-table-name');
    if (!input || !input.value.trim()) return;
    tables.push({ id: Date.now(), name: input.value.trim(), status: 'empty' });
    input.value = '';
    renderAdminLists();
    renderTables();
}

function deleteTable(id) {
    var table = tables.find(function(t) { return t.id === id; });
    if (table && table.status === 'occupied') { alert("Bàn đang có khách, không thể xóa!"); return; }
    tables = tables.filter(function(t) { return t.id !== id; });
    renderAdminLists();
    renderTables();
}

function addNewProduct() {
    var nameInput = document.getElementById('new-product-name');
    var priceInput = document.getElementById('new-product-price');
    if (!nameInput || !priceInput || !nameInput.value.trim() || !priceInput.value) return;
    products.push({ id: Date.now(), name: nameInput.value.trim(), price: parseInt(priceInput.value) });
    nameInput.value = '';
    priceInput.value = '';
    renderAdminLists();
    renderMenu();
}

function deleteProduct(id) {
    products = products.filter(function(p) { return p.id !== id; });
    renderAdminLists();
    renderMenu();
}
