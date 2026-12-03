// Khai báo dữ liệu là mảng có các object nhân viên
const employees = [
    {
        id: "NV001",
        name: "Hà Đông",
        phone: "0912345670",
        acount: "avt",
        email: "hadong@mail.com",
        year: "2000"
    },
    {
        id: "NV002",
        name: "Gia Định",
        phone: "0334235789",
        acount: "bnt",
        email: "giadinh@gmail.com",
        year: "2002"
    },
    {
        id: "NV003",
        name: "Đồng Hới",
        phone: "0349823553",
        acount: "btn",
        email: "donghoi@gmail.com",
        year: "1999"
    }
];

// Hàm render nhân viên lên table
function renderEmployeeTable(list) {
    //debugger;
    const tableBody = document.getElementById("employeeTableBody1");
    if (!tableBody) return;

    const rowHTML = list.map(function (emp, index) {
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${emp.id}</td>
            <td>${emp.name}</td>
            <td>${emp.phone}</td>
            <td>${emp.acount}</td>
            <td>${emp.email}</td>
            <td>${emp.year}</td>
            <td><button type="button" class="btn-select">Chọn</button></td>
        </tr>    
        `
    }).join("");
    //debugger;
    tableBody.innerHTML = rowHTML;
}

renderEmployeeTable(employees);

//Tìm kiếm nhân viên
//Lấy các đối tượng
const btnSearch = document.getElementById("btnSearch1");
const searchIdInput = document.getElementById("searchId1");
//debugger;

if (btnSearch && searchIdInput) {
    btnSearch.addEventListener("click", function () {
        const keyword = searchIdInput.value.trim().toLowerCase();

        //Nếu keyword mà rỗng thì sẽ load lại toàn bộ nhân viên
        if (keyword === "") {
            renderEmployeeTable(employees);
            return;
        }

        const matchedEmployees = employees.filter(function (emp) {
            return emp.id.toLowerCase().includes(keyword);
        });

        renderEmployeeTable(matchedEmployees);
        console.log(`Số lượng nhân viên tìm thấy: ${matchedEmployees.length}`);
    });
}