// const seartInputRaw = "        nv123  ";
// const normalizeCode = seartInputRaw.trim().toUpperCase();
// console.log("Mã tiêu chuẩn của nhân viên là:", normalizeCode);


const strEmail = "nguyendong@gmailcom";
const hasAtSign = strEmail.includes("@");
const hasDot = strEmail.indexOf(".", strEmail.indexOf("@")) !== -1;

console.log("Email có '@' và dấu '.' sau @", hasAtSign && hasDot);