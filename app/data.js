export const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย."];
export const current = [32, 35, 44, 41, 46, 41, 45, 48, 46, 50, 55, 58, 54, 47, 50, 55, 60];
export const previous = [26, 28, 30, 31, 29, 33, 29, 31, 27, 26, 20, 23, 26, 26, 22, 20, 25];

export const kpis = [
  { label: "ผู้ใช้บริการ", dot: "#e11d48", value: "2,056", change: "4.2%", up: true, last: "เทียบ 1,943 เดือนก่อน" },
  { label: "คำขอทั้งหมด", dot: "#7f5d99", value: "3,254", change: "1.05%", up: true, last: "เทียบ 3,220 เดือนก่อน" },
  { label: "นัดหมายสำเร็จ", dot: "#7c3aed", value: "2,145", change: "0.8%", up: false, last: "เทียบ 2,162 เดือนก่อน" },
];

export const stats = [
  { label: "ผู้ป่วยวันนี้", value: "128", change: "+12%", up: true, icon: "users" },
  { label: "เตียงว่าง", value: "24", change: "-3", up: false, icon: "bed" },
  { label: "นัดหมายรอยืนยัน", value: "17", change: "+5", up: true, icon: "calendar" },
  { label: "เวลารอเฉลี่ย", value: "18 นาที", change: "-2 นาที", up: true, icon: "clock" },
];

export const statusLabel = { pending: "รอตรวจสอบ", confirmed: "ยืนยันแล้ว", complete: "เสร็จสิ้น" };

export const rows = [
  { id: "A1031", name: "สมชาย ใจดี", dept: "อายุรกรรม", date: "9 ธ.ค. 2569", time: "09:30", status: "pending" },
  { id: "A1030", name: "วรรณา สุขใจ", dept: "กุมารเวช", date: "9 ธ.ค. 2569", time: "10:15", status: "confirmed" },
  { id: "A1029", name: "ประเสริฐ มั่นคง", dept: "ศัลยกรรม", date: "8 ธ.ค. 2569", time: "13:00", status: "complete" },
  { id: "A1028", name: "กมลชนก ทองดี", dept: "สูติ-นรีเวช", date: "8 ธ.ค. 2569", time: "14:45", status: "confirmed" },
  { id: "A1027", name: "ธนพล ศรีสวัสดิ์", dept: "อายุรกรรม", date: "7 ธ.ค. 2569", time: "08:45", status: "complete" },
  { id: "A1026", name: "นภัสสร แก้วใส", dept: "กุมารเวช", date: "7 ธ.ค. 2569", time: "11:20", status: "pending" },
  { id: "A1025", name: "อนุชา พงษ์ไพร", dept: "ศัลยกรรม", date: "6 ธ.ค. 2569", time: "15:10", status: "complete" },
  { id: "A1024", name: "พิมพ์ชนก รุ่งเรือง", dept: "อายุรกรรม", date: "6 ธ.ค. 2569", time: "09:00", status: "confirmed" },
];
