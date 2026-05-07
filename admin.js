const API = "http://localhost:5000/api";
let membersData = [];

function show(id) {
  document.querySelectorAll("[id]").forEach(el => {
    if (["dashboard","addMember","attendance","payment","workout"].includes(el.id))
      el.classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}

/* ===============================
   LOAD MEMBERS & DASHBOARD
=================================*/
async function loadMembers() {
  const res = await fetch(`${API}/members`);
  membersData = await res.json();

  totalMembers.innerText = membersData.length;

  memberTable.innerHTML = "";
  attUser.innerHTML = "";
  payUser.innerHTML = "";
  wdUser.innerHTML = "";

  membersData.forEach(m => {
    memberTable.innerHTML += `
      <tr class="border-b">
        <td class="p-2">${m.name}</td>
        <td class="p-2">${m.email}</td>
      </tr>
    `;

    attUser.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    payUser.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    wdUser.innerHTML += `<option value="${m.id}">${m.name}</option>`;
  });
}

loadMembers();

/* ===============================
   ADD MEMBER WITH VALIDATION
=================================*/
async function addMember() {
  const name = mName.value.trim();
  const email = mEmail.value.trim();
  const pass = mPass.value.trim();
  const confirm = mConfirm.value.trim();

  addError.innerText = "";

  if (!name || !email || !pass || !confirm) {
    addError.innerText = "All fields are required";
    return;
  }

  if (pass.length < 4) {
    addError.innerText = "Password must be at least 4 characters";
    return;
  }

  if (pass !== confirm) {
    addError.innerText = "Passwords do not match";
    return;
  }

  const emailExists = membersData.some(m => m.email === email);
  if (emailExists) {
    addError.innerText = "Email already exists";
    return;
  }

  await fetch(`${API}/members/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: pass })
  });

  alert("Member Added Successfully");
  mName.value = mEmail.value = mPass.value = mConfirm.value = "";
  loadMembers();
}

/* ===============================
   ATTENDANCE
=================================*/
async function markAttendance() {
  const userId = attUser.value;

  const res = await fetch(`${API}/attendance/mark`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId })
  });

  const data = await res.json();
  alert(data.message);
  loadAttendanceTable();
}

async function loadAttendanceTable() {
  const userId = attUser.value;
  const res = await fetch(`${API}/attendance/${userId}`);
  const data = await res.json();

  attTable.innerHTML = "";
  data.forEach(a => {
    attTable.innerHTML += `
      <tr class="border-b">
        <td class="p-2">${a.date}</td>
      </tr>
    `;
  });
}

attUser?.addEventListener("change", loadAttendanceTable);

/* ===============================
   EXCEL DOWNLOAD
=================================*/
function downloadExcel() {
  const userId = attUser.value;
  window.open(`${API}/attendance/report/${userId}`);
}

/* ===============================
   PAYMENT SECTION
=================================*/
async function processPayment() {
  const userId = payUser.value;
  const amount = parseInt(planSelect.value);
  const method = payMethod.value;

  if (!userId) {
    alert("Select Member");
    return;
  }

  if (method === "cash") {
    await savePayment(userId, amount, "cash", "Cash Payment", "success");
    generateReceipt(userId, amount, "Cash", "Manual");
  }

  if (method === "online") {
    openRazorpay(userId, amount);
  }
}

/* ===============================
   SAVE PAYMENT TO DATABASE
=================================*/
async function savePayment(userId, amount, method, paymentId, status) {
  await fetch(`${API}/payments/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      membership_id: 1,
      amount,
      method,
      razorpay_payment_id: paymentId,
      status
    })
  });

  loadPayments();
}

/* ===============================
   RAZORPAY
=================================*/
function openRazorpay(userId, amount) {
  const options = {
    key: "rzp_test_Scutcz1j1GRiki",
    amount: amount * 100,
    currency: "INR",
    name: "GymPro Fitness",
    description: "Membership Payment",
    handler: function (response) {
      savePayment(
        userId,
        amount,
        "online",
        response.razorpay_payment_id,
        "success"
      );
      generateReceipt(userId, amount, "Online", response.razorpay_payment_id);
    },
    theme: { color: "#4F46E5" }
  };

  const rzp = new Razorpay(options);
  rzp.open();
}

/* ===============================
   LOAD PAYMENTS TABLE
=================================*/
async function loadPayments() {
  const userId = payUser.value;
  if (!userId) return;

  const res = await fetch(`${API}/payments/${userId}`);
  const data = await res.json();

  paymentTable.innerHTML = "";

  data.forEach(p => {
    paymentTable.innerHTML += `
      <tr class="border-b">
        <td class="p-2">${payUser.options[payUser.selectedIndex].text}</td>
        <td class="p-2">₹${p.amount}</td>
        <td class="p-2">${p.method}</td>
        <td class="p-2">${p.status || "success"}</td>
      </tr>
    `;
  });
}

payUser?.addEventListener("change", loadPayments);

/* ===============================
   RECEIPT GENERATOR
=================================*/
function generateReceipt(userId, amount, method, paymentId) {
  const member = membersData.find(m => m.id == userId);

  const receiptWindow = window.open("", "Receipt");
  receiptWindow.document.write(`
    <html>
    <head>
    <title>Receipt</title>
    <style>
      body { font-family: Arial; padding:20px }
      .header { text-align:center }
      .logo { font-size:24px; font-weight:bold }
      table { width:100%; margin-top:20px }
      td { padding:8px }
    </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🏋️ GymPro Fitness</div>
        <p>Aurangabad, Maharashtra</p>
      </div>
      <hr/>
      <table>
        <tr><td>Member Name:</td><td>${member.name}</td></tr>
        <tr><td>Amount:</td><td>₹${amount}</td></tr>
        <tr><td>Method:</td><td>${method}</td></tr>
        <tr><td>Transaction ID:</td><td>${paymentId}</td></tr>
        <tr><td>Date:</td><td>${new Date().toLocaleDateString()}</td></tr>
      </table>
      <br/>
      <p style="text-align:center">Thank You for Choosing GymPro 💪</p>
    </body>
    </html>
  `);

  receiptWindow.document.close();
  receiptWindow.print();
}

/* ===============================
   ASSIGN WORKOUT + DIET
=================================*/
async function assignPlan() {
  const userId = wdUser.value;

  await fetch(`${API}/workouts/assign-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      monday: monday.value,
      tuesday: tuesday.value,
      wednesday: wednesday.value,
      thursday: thursday.value,
      friday: friday.value,
      dietMonday: dietMonday.value,
      dietTuesday: dietTuesday.value
    })
  });

  alert("Workout & Diet Plan Assigned Successfully");
}