// ==========================================
// Member Registration (Supabase Auth + Trigger)
// ==========================================
(function initRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    const registerStatus = document.getElementById('registerStatus');
    const submitBtn = document.getElementById('registerSubmitBtn');
    const resetBtn = document.getElementById('registerResetBtn');

    if (!registerForm || !registerStatus) return;
    if (registerForm.dataset.bound === 'true') return;
    registerForm.dataset.bound = 'true';

    const fields = {
        fullName: {
            input: document.getElementById('regFullName'),
            errorEl: document.getElementById('errorFullName')
        },
        nickname: {
            input: document.getElementById('regNickname'),
            errorEl: document.getElementById('errorNickname')
        },
        email: {
            input: document.getElementById('regEmail'),
            errorEl: document.getElementById('errorEmail')
        },
        password: {
            input: document.getElementById('regPassword'),
            errorEl: document.getElementById('errorPassword')
        },
        confirmPassword: {
            input: document.getElementById('regConfirmPassword'),
            errorEl: document.getElementById('errorConfirmPassword')
        }
    };

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(fieldKey, message) {
        const entry = fields[fieldKey];
        if (!entry) return;

        if (entry.input) {
            entry.input.classList.toggle('is-invalid', Boolean(message));
            if (message) {
                entry.input.setAttribute('aria-invalid', 'true');
            } else {
                entry.input.removeAttribute('aria-invalid');
            }
        }
        if (entry.errorEl) {
            entry.errorEl.textContent = message || '';
        }
    }

    function clearAllFieldErrors() {
        Object.keys(fields).forEach((key) => setFieldError(key, ''));
    }

    function setStatus(type, title, detail) {
        registerStatus.replaceChildren();
        registerStatus.className = `register-status is-${type}`;

        const titleEl = document.createElement('strong');
        titleEl.textContent = title;
        registerStatus.appendChild(titleEl);

        if (detail) {
            const detailEl = document.createElement('p');
            detailEl.textContent = detail;
            registerStatus.appendChild(detailEl);
        }

        registerStatus.hidden = false;
    }

    function hideStatus() {
        registerStatus.hidden = true;
        registerStatus.className = 'register-status';
        registerStatus.replaceChildren();
    }

    function validateFormValues() {
        clearAllFieldErrors();

        const fullName = (fields.fullName.input?.value || '').trim();
        const nickname = (fields.nickname.input?.value || '').trim();
        const email = (fields.email.input?.value || '').trim();
        const password = fields.password.input?.value || '';
        const confirmPassword = fields.confirmPassword.input?.value || '';

        let firstInvalidInput = null;

        if (!fullName) {
            setFieldError('fullName', 'กรุณากรอกชื่อ-นามสกุล');
            firstInvalidInput = firstInvalidInput || fields.fullName.input;
        } else if (fullName.length > 150) {
            setFieldError('fullName', 'ชื่อ-นามสกุลต้องยาวไม่เกิน 150 ตัวอักษร');
            firstInvalidInput = firstInvalidInput || fields.fullName.input;
        }

        if (!nickname) {
            setFieldError('nickname', 'กรุณากรอกชื่อเล่น');
            firstInvalidInput = firstInvalidInput || fields.nickname.input;
        } else if (nickname.length > 60) {
            setFieldError('nickname', 'ชื่อเล่นต้องยาวไม่เกิน 60 ตัวอักษร');
            firstInvalidInput = firstInvalidInput || fields.nickname.input;
        }

        if (!email) {
            setFieldError('email', 'กรุณากรอกอีเมล');
            firstInvalidInput = firstInvalidInput || fields.email.input;
        } else if (!EMAIL_REGEX.test(email)) {
            setFieldError('email', 'รูปแบบอีเมลไม่ถูกต้อง');
            firstInvalidInput = firstInvalidInput || fields.email.input;
        }

        if (!password) {
            setFieldError('password', 'กรุณากรอกรหัสผ่าน');
            firstInvalidInput = firstInvalidInput || fields.password.input;
        } else if (password.trim().length === 0) {
            setFieldError('password', 'รหัสผ่านต้องไม่เป็นช่องว่างล้วน');
            firstInvalidInput = firstInvalidInput || fields.password.input;
        } else if (password.length < 8) {
            setFieldError('password', 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
            firstInvalidInput = firstInvalidInput || fields.password.input;
        }

        if (!confirmPassword) {
            setFieldError('confirmPassword', 'กรุณายืนยันรหัสผ่าน');
            firstInvalidInput = firstInvalidInput || fields.confirmPassword.input;
        } else if (confirmPassword !== password) {
            setFieldError('confirmPassword', 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
            firstInvalidInput = firstInvalidInput || fields.confirmPassword.input;
        }

        if (firstInvalidInput) {
            firstInvalidInput.focus();
            return null;
        }

        return { fullName, nickname, email, password };
    }

    function getSafeAuthErrorMessage(err) {
        const msg = String(err?.message || '').toLowerCase();
        const code = String(err?.code || '').toLowerCase();

        if (err?.status === 429 || code.includes('rate_limit') || msg.includes('rate limit') || msg.includes('too many')) {
            return 'ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง';
        }
        if (code === 'email_address_invalid' || (msg.includes('email') && msg.includes('invalid'))) {
            return 'รูปแบบหรือโดเมนอีเมลไม่รองรับ (เช่น @example.com) กรุณาใช้อีเมลโดเมนจริง เช่น @gmail.com';
        }
        if (code === 'signup_disabled' || msg.includes('signups not allowed')) {
            return 'ระบบยังไม่เปิดรับการสมัครสมาชิกในขณะนี้';
        }
        if (msg.includes('failed to fetch') || msg.includes('network')) {
            return 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่';
        }
        if (msg.includes('password')) {
            return 'รหัสผ่านไม่ตรงตามนโยบายความปลอดภัยของระบบ กรุณาตั้งรหัสผ่านให้แข็งแรงขึ้น (อย่างน้อย 8 ตัวอักษร)';
        }
        if (msg.includes('database error')) {
            return 'ไม่สามารถบันทึกข้อมูลสมาชิกได้ในขณะนี้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่อีกครั้ง';
        }
        return 'ไม่สามารถดำเนินการสมัครสมาชิกได้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่อีกครั้ง';
    }

    Object.keys(fields).forEach((key) => {
        const entry = fields[key];
        if (entry.input) {
            entry.input.addEventListener('input', () => setFieldError(key, ''));
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideStatus();

        const values = validateFormValues();
        if (!values) return;

        if (!window.supabase) {
            setStatus(
                'error',
                'ยังไม่พร้อมเชื่อมต่อฐานข้อมูล',
                'โหลดไลบรารี Supabase JS (CDN) ไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ตแล้วกด Ctrl + Shift + R รีเฟรชหน้าเว็บ'
            );
            return;
        }

        if (!window.supabaseClient) {
            setStatus(
                'error',
                'ยังไม่พร้อมเชื่อมต่อฐานข้อมูล',
                'ไม่พบ window.supabaseClient จากไฟล์ supabase-client.js กรุณาบันทึกไฟล์ทั้งหมดแล้วกด Ctrl + Shift + R รีเฟรชหน้าเว็บ'
            );
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        if (resetBtn) resetBtn.disabled = true;
        setStatus('loading', 'กำลังดำเนินการสมัครสมาชิก...', 'กรุณารอสักครู่ ระบบกำลังส่งข้อมูลไปยัง Supabase');

        try {
            const { data, error } = await window.supabaseClient.auth.signUp({
                email: values.email,
                password: values.password,
                options: {
                    data: {
                        full_name: values.fullName,
                        nickname: values.nickname
                    }
                }
            });

            if (error) {
                throw error;
            }

            if (data && data.session) {
                registerForm.reset();
                setStatus(
                    'success',
                    '✓ สมัครสมาชิกสำเร็จ และเข้าสู่ระบบเรียบร้อยแล้ว',
                    `บันทึกบัญชีผู้ใช้พร้อมข้อมูลสมาชิก (${values.fullName} / ${values.nickname}) เรียบร้อยแล้ว`
                );
            } else {
                setStatus(
                    'info',
                    '📩 ส่งคำขอสมัครสมาชิกแล้ว',
                    'กรุณาตรวจสอบกล่องจดหมายอีเมลของคุณเพื่อยืนยันการสมัครสมาชิก (หากข้อมูลถูกต้องและพร้อมใช้งาน ระบบจะสร้างบัญชีและบันทึกข้อมูลสมาชิกให้อัตโนมัติ)'
                );
            }
        } catch (err) {
            setStatus('error', '✗ เกิดข้อผิดพลาดในการสมัครสมาชิก', getSafeAuthErrorMessage(err));
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (resetBtn) resetBtn.disabled = false;
        }
    });

    registerForm.addEventListener('reset', () => {
        clearAllFieldErrors();
        hideStatus();
    });
})();
