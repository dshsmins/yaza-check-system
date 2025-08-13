// 전역 변수
let students = [];
let isAdminLoggedIn = false;

// DOM 요소들
const adminLoginBtn = document.getElementById('adminLoginBtn');
const loginModal = document.getElementById('loginModal');
const adminPanel = document.getElementById('adminPanel');
const studentForm = document.getElementById('studentForm');
const attendanceForm = document.getElementById('attendanceForm');
const loginForm = document.getElementById('loginForm');
const cancelLogin = document.getElementById('cancelLogin');
const logoutBtn = document.getElementById('logoutBtn');

// 이벤트 리스너 등록
document.addEventListener('DOMContentLoaded', function() {
    loadStudents();
    setupEventListeners();
    updateDisplay();
});

function setupEventListeners() {
    // 관리자 로그인 버튼
    adminLoginBtn.addEventListener('click', () => {
        loginModal.classList.remove('hidden');
    });

    // 로그인 모달 취소
    cancelLogin.addEventListener('click', () => {
        loginModal.classList.add('hidden');
        loginForm.reset();
    });

    // 로그인 폼 제출
    loginForm.addEventListener('submit', handleAdminLogin);

    // 출석 폼 제출
    attendanceForm.addEventListener('submit', handleAttendanceSubmit);

    // 로그아웃
    logoutBtn.addEventListener('click', handleLogout);

    // 모달 외부 클릭 시 닫기
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.classList.add('hidden');
            loginForm.reset();
        }
    });
}

// 관리자 로그인 처리
function handleAdminLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    
    // 관리자 계정 확인 (25_jwj0209@dshs.kr)
    if (email === '25_jwj0209@dshs.kr' && password === 'admin123') {
        isAdminLoggedIn = true;
        loginModal.classList.add('hidden');
        loginForm.reset();
        showAdminPanel();
        showNotification('관리자로 로그인되었습니다.', 'success');
    } else {
        showNotification('이메일 또는 비밀번호가 올바르지 않습니다.', 'error');
    }
}

// 출석 제출 처리
function handleAttendanceSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value.trim();
    const studentId = document.getElementById('studentId').value.trim();
    const yazaType = document.getElementById('yazaType').value;
    const attendance = document.getElementById('attendance').value;
    
    // 중복 체크
    const existingIndex = students.findIndex(s => s.studentId === studentId);
    
    if (existingIndex !== -1) {
        // 기존 학생 정보 업데이트
        students[existingIndex] = {
            name,
            studentId,
            yazaType,
            attendance,
            timestamp: new Date().toISOString()
        };
        showNotification('출석 정보가 업데이트되었습니다.', 'success');
    } else {
        // 새로운 학생 추가
        students.push({
            name,
            studentId,
            yazaType,
            attendance,
            timestamp: new Date().toISOString()
        });
        showNotification('출석 정보가 등록되었습니다.', 'success');
    }
    
    // 폼 초기화
    attendanceForm.reset();
    
    // 데이터 저장 및 화면 업데이트
    saveStudents();
    updateDisplay();
}

// 관리자 패널 표시
function showAdminPanel() {
    studentForm.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    adminLoginBtn.classList.add('hidden');
}

// 학생 폼 표시
function showStudentForm() {
    studentForm.classList.remove('hidden');
    adminPanel.classList.add('hidden');
    adminLoginBtn.classList.remove('hidden');
}

// 로그아웃 처리
function handleLogout() {
    isAdminLoggedIn = false;
    showStudentForm();
    showNotification('로그아웃되었습니다.', 'info');
}

// 학생 목록 업데이트
function updateDisplay() {
    if (isAdminLoggedIn) {
        updateStats();
        updateLists();
    }
}

// 통계 업데이트
function updateStats() {
    const totalCount = students.length;
    const attendCount = students.filter(s => s.attendance === '참가').length;
    const absentCount = students.filter(s => s.attendance === '불참').length;
    
    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('attendCount').textContent = attendCount;
    document.getElementById('absentCount').textContent = absentCount;
}

// 학생 목록 업데이트
function updateLists() {
    const attendList = document.getElementById('attendList');
    const absentList = document.getElementById('absentList');
    
    // 참가 학생 목록
    const attendStudents = students
        .filter(s => s.attendance === '참가')
        .sort((a, b) => parseInt(a.studentId) - parseInt(b.studentId));
    
    // 불참 학생 목록
    const absentStudents = students
        .filter(s => s.attendance === '불참')
        .sort((a, b) => parseInt(a.studentId) - parseInt(b.studentId));
    
    // 참가 목록 렌더링
    attendList.innerHTML = attendStudents.length > 0 
        ? attendStudents.map(s => createStudentItem(s)).join('')
        : '<p class="no-data">참가 학생이 없습니다.</p>';
    
    // 불참 목록 렌더링
    absentList.innerHTML = absentStudents.length > 0
        ? absentStudents.map(s => createStudentItem(s)).join('')
        : '<p class="no-data">불참 학생이 없습니다.</p>';
}

// 학생 항목 생성
function createStudentItem(student) {
    return `
        <div class="student-item">
            <div class="name">${student.name}</div>
            <div class="info">학번: ${student.studentId} | ${student.yazaType}</div>
        </div>
    `;
}

// 알림 표시
function showNotification(message, type = 'info') {
    // 기존 알림 제거
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 스타일 적용
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        z-index: 1001;
        animation: slideIn 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    // 타입별 색상
    switch(type) {
        case 'success':
            notification.style.background = 'linear-gradient(45deg, #4caf50, #66bb6a)';
            break;
        case 'error':
            notification.style.background = 'linear-gradient(45deg, #f44336, #e53935)';
            break;
        case 'info':
            notification.style.background = 'linear-gradient(45deg, #2196f3, #42a5f5)';
            break;
    }
    
    document.body.appendChild(notification);
    
    // 3초 후 자동 제거
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .no-data {
        text-align: center;
        color: #b0bec5;
        font-style: italic;
        padding: 20px;
    }
`;
document.head.appendChild(style);

// 로컬 스토리지에 데이터 저장
function saveStudents() {
    localStorage.setItem('yazaStudents', JSON.stringify(students));
}

// 로컬 스토리지에서 데이터 로드
function loadStudents() {
    const saved = localStorage.getItem('yazaStudents');
    if (saved) {
        students = JSON.parse(saved);
    }
}

// 실시간 업데이트 (5초마다)
setInterval(() => {
    if (isAdminLoggedIn) {
        updateDisplay();
    }
}, 5000);
