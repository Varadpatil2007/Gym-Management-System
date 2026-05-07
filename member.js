const API = "http://localhost:5000/api";
const user = JSON.parse(localStorage.getItem("user"));

/* ===============================
   SECURITY CHECK
=================================*/
if (!user || user.role !== "member") {
  alert("Unauthorized Access");
  window.location = "login.html";
}

/* ===============================
   LOAD MEMBER PROFILE
=================================*/
async function loadProfile() {
  document.getElementById("memberName").innerText = user.name;
}

/* ===============================
   LOAD WORKOUT PLAN (DAYWISE)
=================================*/
async function loadWorkout() {
  const res = await fetch(`${API}/workouts/${user.id}`);
  const data = await res.json();

  if (data.length > 0) {
    const w = data[0];

    workoutTable.innerHTML = `
      <tr><td>Monday</td><td>${w.monday || "-"}</td></tr>
      <tr><td>Tuesday</td><td>${w.tuesday || "-"}</td></tr>
      <tr><td>Wednesday</td><td>${w.wednesday || "-"}</td></tr>
      <tr><td>Thursday</td><td>${w.thursday || "-"}</td></tr>
      <tr><td>Friday</td><td>${w.friday || "-"}</td></tr>
      <tr><td>Saturday</td><td>${w.saturday || "-"}</td></tr>
      <tr><td>Sunday</td><td>${w.sunday || "-"}</td></tr>
    `;
  } else {
    workoutTable.innerHTML = `<tr><td colspan="2">No Workout Assigned</td></tr>`;
  }
}

/* ===============================
   LOAD DIET PLAN
=================================*/
async function loadDiet() {
  const res = await fetch(`${API}/diet/${user.id}`);
  const data = await res.json();

  if (data.length > 0) {
    const d = data[0];

    dietTable.innerHTML = `
      <tr><td>Monday</td><td>${d.monday || "-"}</td></tr>
      <tr><td>Tuesday</td><td>${d.tuesday || "-"}</td></tr>
      <tr><td>Wednesday</td><td>${d.wednesday || "-"}</td></tr>
      <tr><td>Thursday</td><td>${d.thursday || "-"}</td></tr>
      <tr><td>Friday</td><td>${d.friday || "-"}</td></tr>
      <tr><td>Saturday</td><td>${d.saturday || "-"}</td></tr>
      <tr><td>Sunday</td><td>${d.sunday || "-"}</td></tr>
    `;
  } else {
    dietTable.innerHTML = `<tr><td colspan="2">No Diet Plan Assigned</td></tr>`;
  }
}

/* ===============================
   LOAD ATTENDANCE
=================================*/
async function loadAttendance() {
  const res = await fetch(`${API}/attendance/${user.id}`);
  const data = await res.json();

  attendanceTable.innerHTML = "";

  if (data.length === 0) {
    attendanceTable.innerHTML =
      "<tr><td>No attendance records</td></tr>";
    return;
  }

  data.forEach(a => {
    attendanceTable.innerHTML += `
      <tr class="border-b">
        <td class="p-2">${a.date}</td>
      </tr>
    `;
  });
}

/* ===============================
   LOAD PAYMENT HISTORY
=================================*/
async function loadPayments() {
  const res = await fetch(`${API}/payments/${user.id}`);
  const data = await res.json();

  paymentTable.innerHTML = "";

  if (data.length === 0) {
    paymentTable.innerHTML =
      "<tr><td colspan='4'>No payment history</td></tr>";
    return;
  }

  data.forEach(p => {
    paymentTable.innerHTML += `
      <tr class="border-b">
        <td class="p-2">₹${p.amount}</td>
        <td class="p-2">${p.method}</td>
        <td class="p-2">${p.status || "success"}</td>
        <td class="p-2">${new Date(p.date).toLocaleDateString()}</td>
      </tr>
    `;
  });
}

/* ===============================
   MEMBERSHIP EXPIRY CHECK
=================================*/
async function checkMembershipExpiry() {
  const res = await fetch(`${API}/membership/${user.id}`);
  const data = await res.json();

  if (!data || !data.end_date) return;

  const today = new Date();
  const endDate = new Date(data.end_date);

  const diffTime = endDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 5 && diffDays > 0) {
    expiryNotice.innerText =
      `⚠ Your membership expires in ${diffDays} days`;
    expiryNotice.classList.remove("hidden");
  }

  if (diffDays <= 0) {
    expiryNotice.innerText =
      "❌ Your membership has expired. Please renew.";
    expiryNotice.classList.remove("hidden");
  }
}

/* ===============================
   LOGOUT
=================================*/
function logout() {
  localStorage.removeItem("user");
  window.location = "login.html";
}

/* ===============================
   INITIALIZE DASHBOARD
=================================*/
async function initDashboard() {
  await loadProfile();
  await loadWorkout();
  await loadDiet();
  await loadAttendance();
  await loadPayments();
  await checkMembershipExpiry();
}

initDashboard();