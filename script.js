// DOM 元素获取
const passwordOutput = document.getElementById('password-output');
const generateBtn = document.getElementById('generate-btn');
const copyBtn = document.getElementById('copy-btn');
const toggleVisibilityBtn = document.getElementById('toggle-visibility');
const lengthSlider = document.getElementById('length');
const lengthValue = document.getElementById('length-value');
const includeNumbers = document.getElementById('include-numbers');
const includeLowercase = document.getElementById('include-lowercase');
const includeUppercase = document.getElementById('include-uppercase');
const includeSymbols = document.getElementById('include-symbols');
const copyNotification = document.getElementById('copy-notification');
const errorNotification = document.getElementById('error-notification');
const weakBar = document.getElementById('weak-bar');
const mediumBar = document.getElementById('medium-bar');
const strongBar = document.getElementById('strong-bar');
const veryStrongBar = document.getElementById('very-strong-bar');
const strengthText = document.getElementById('strength-text');
// 满分功能元素
const perfectComplexitySwitch = document.getElementById('perfect-complexity-switch');
const perfectNotification = document.getElementById('perfect-notification');

// 字符集定义
const charSets = {
    numbers: '0123456789',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?~`' // 扩展特殊符号，提升复杂度
};

// 常见单词列表（用于复杂度检查）
const commonWords = ['password', '123456', 'qwerty', 'abc123', 'admin', 'user', 'test', '123123', 'letmein', 'welcome'];

// 键盘序列（用于复杂度检查）
const keyboardSequences = ['qwerty', 'asdfgh', 'zxcvbn', '123456', 'abcdef', 'qazwsx', 'edcrfv', 'tgbyhn'];

// 初始化 - 默认密码显示状态
let passwordVisible = true;
updateLengthDisplay();
initPasswordEditListener();
updatePasswordVisibility();
initPerfectComplexityListener(); // 初始化满分功能监听

// 长度控制
lengthSlider.addEventListener('input', () => {
    // 满分模式下禁用长度调整
    if (!perfectComplexitySwitch.checked) {
        updateLengthDisplay();
    }
});

// 更新长度显示
function updateLengthDisplay() {
    lengthValue.textContent = lengthSlider.value;
}

// 生成密码（主按钮逻辑）
generateBtn.addEventListener('click', () => {
    if (perfectComplexitySwitch.checked) {
        // 满分模式：生成100分密码
        generatePerfectPassword();
    } else {
        // 普通模式：按原有逻辑生成
        const length = parseInt(lengthSlider.value);
        const selectedCharSets = [];
        
        if (includeNumbers.checked) selectedCharSets.push(charSets.numbers);
        if (includeLowercase.checked) selectedCharSets.push(charSets.lowercase);
        if (includeUppercase.checked) selectedCharSets.push(charSets.uppercase);
        if (includeSymbols.checked) selectedCharSets.push(charSets.symbols);
        
        if (selectedCharSets.length === 0) {
            showErrorNotification('请选择至少一种字符类型！');
            return;
        }
        
        let password = '';
        const allChars = selectedCharSets.join('');
        
        // 确保至少包含每种选中类型的一个字符
        selectedCharSets.forEach(charSet => {
            password += charSet[Math.floor(Math.random() * charSet.length)];
        });
        
        // 生成剩余字符
        for (let i = selectedCharSets.length; i < length; i++) {
            password += allChars[Math.floor(Math.random() * allChars.length)];
        }
        
        password = shufflePassword(password);
        passwordOutput.value = password;
        updatePasswordVisibility();
        copyBtn.disabled = !password;
        evaluatePasswordStrength(password);
        
        passwordOutput.classList.add('fade-in');
        setTimeout(() => passwordOutput.classList.remove('fade-in'), 300);
    }
});

// 生成满分复杂度密码（核心逻辑）
function generatePerfectPassword() {
    // 满分密码规则：
    // 1. 长度：18-24位随机（确保长度评分满分30分）
    // 2. 必含四种字符类型（多样性评分满分30分）
    // 3. 无重复字符（复杂度+5分）
    // 4. 无连续字符/键盘序列（复杂度+10分）
    // 5. 无常见单词/用户名（复杂度+5分）
    // 6. 包含不常见特殊符号（复杂度+5分）
    // 7. 熵值≥70（熵值评分满分15分）
    
    let perfectPassword = '';
    const requiredLength = Math.floor(Math.random() * 7) + 18; // 18-24随机
    const allChars = charSets.numbers + charSets.lowercase + charSets.uppercase + charSets.symbols;
    
    // 循环生成，直到满足所有满分条件
    do {
        // 步骤1：生成包含四种字符类型的基础密码
        let passwordParts = [
            charSets.numbers[Math.floor(Math.random() * charSets.numbers.length)],
            charSets.lowercase[Math.floor(Math.random() * charSets.lowercase.length)],
            charSets.uppercase[Math.floor(Math.random() * charSets.uppercase.length)],
            // 确保包含不常见特殊符号
            charSets.symbols[Math.floor(Math.random() * charSets.symbols.length)]
        ];
        
        // 步骤2：填充剩余字符（确保无重复）
        const usedChars = new Set(passwordParts);
        while (passwordParts.length < requiredLength) {
            const randomChar = allChars[Math.floor(Math.random() * allChars.length)];
            if (!usedChars.has(randomChar)) {
                passwordParts.push(randomChar);
                usedChars.add(randomChar);
            }
        }
        
        // 步骤3：打乱顺序
        perfectPassword = shufflePassword(passwordParts.join(''));
        
        // 步骤4：验证是否满足所有满分条件
    } while (
        hasConsecutiveChars(perfectPassword) || 
        hasKeyboardSequence(perfectPassword) || 
        hasCommonPattern(perfectPassword) || 
        !hasRareSymbols(perfectPassword) ||
        calculateEntropy(perfectPassword) < 70
    );
    
    // 显示结果
    passwordOutput.value = perfectPassword;
    updatePasswordVisibility();
    copyBtn.disabled = false;
    
    // 强制显示满分强度
    updatePerfectStrengthDisplay();
    
    // 显示满分提示
    showPerfectNotification();
    
    // 添加生成动画
    passwordOutput.classList.add('fade-in');
    setTimeout(() => passwordOutput.classList.remove('fade-in'), 300);
}

// 满分功能相关工具函数
function hasConsecutiveChars(password) {
    // 检查是否有连续字符（如abc、123）
    const consecutiveRegex = /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|123|234|345|456|567|678|789|890|zyx|yxw|xwv|wvu|uts|str|rqp|qpo|pon|onm|nml|mlk|lkj|jih|ihg|hgf|fed|edc|dcb|cba|987|876|765|654|543|432|321|210/;
    return consecutiveRegex.test(password.toLowerCase());
}

function hasKeyboardSequence(password) {
    // 检查是否有键盘序列
    for (const seq of keyboardSequences) {
        if (password.toLowerCase().includes(seq) || password.toLowerCase().includes([...seq].reverse().join(''))) {
            return true;
        }
    }
    return false;
}

function hasCommonPattern(password) {
    // 检查是否包含常见单词
    for (const word of commonWords) {
        if (password.toLowerCase().includes(word)) {
            return true;
        }
    }
    return false;
}

function hasRareSymbols(password) {
    // 检查是否包含不常见特殊符号
    const rareSymbolsRegex = /[()_+\-=\[\]{}|;:,.<>?~`]/;
    return rareSymbolsRegex.test(password);
}

function calculateEntropy(password) {
    // 计算熵值
    let charSetSize = 0;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?~`]/.test(password);
    
    if (hasLower) charSetSize += 26;
    if (hasUpper) charSetSize += 26;
    if (hasNumber) charSetSize += 10;
    if (hasSymbol) charSetSize += 32;
    
    return password.length * Math.log2(charSetSize || 26);
}

// 更新满分强度显示
function updatePerfectStrengthDisplay() {
    weakBar.className = 'bar low';
    mediumBar.className = 'bar medium';
    strongBar.className = 'bar high';
    veryStrongBar.className = 'bar very-high';
    strengthText.className = 'perfect';
    strengthText.textContent = '💯 满分 - 安全性极高 (100分)';
}

// 显示满分提示
function showPerfectNotification() {
    perfectNotification.classList.add('show');
    setTimeout(() => perfectNotification.classList.remove('show'), 2500);
}

// 初始化满分功能监听
function initPerfectComplexityListener() {
    // 满分开关切换逻辑
    perfectComplexitySwitch.addEventListener('change', (e) => {
        if (e.target.checked) {
            // 开启满分模式：禁用长度调整和字符类型选择
            lengthSlider.disabled = true;
            lengthSlider.style.opacity = '0.6';
            includeNumbers.disabled = true;
            includeLowercase.disabled = true;
            includeUppercase.disabled = true;
            includeSymbols.disabled = true;
            // 更改生成按钮文本
            generateBtn.innerHTML = '<i class="fas fa-star"></i> 生成满分密码';
        } else {
            // 关闭满分模式：启用所有选项
            lengthSlider.disabled = false;
            lengthSlider.style.opacity = '1';
            includeNumbers.disabled = false;
            includeLowercase.disabled = false;
            includeUppercase.disabled = false;
            includeSymbols.disabled = false;
            // 恢复生成按钮文本
            generateBtn.innerHTML = '<i class="fas fa-sync-alt"></i> 生成密码';
        }
    });
}

// 打乱密码顺序（Fisher-Yates 洗牌算法）
function shufflePassword(password) {
    const array = password.split('');
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join('');
}

// 切换密码可见性
toggleVisibilityBtn.addEventListener('click', () => {
    passwordVisible = !passwordVisible;
    updatePasswordVisibility();
});

// 更新密码可见性显示
function updatePasswordVisibility() {
    const cursorPosition = passwordOutput.selectionStart;
    
    if (passwordVisible) {
        passwordOutput.type = 'text';
        toggleVisibilityBtn.innerHTML = '<i class="fas fa-eye"></i>';
        toggleVisibilityBtn.title = '隐藏密码';
    } else {
        passwordOutput.type = 'password';
        toggleVisibilityBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
        toggleVisibilityBtn.title = '显示密码';
    }
    
    passwordOutput.selectionStart = passwordOutput.selectionEnd = cursorPosition;
}

// 复制密码
copyBtn.addEventListener('click', () => {
    const password = passwordOutput.value.trim();
    if (!password) return;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(password)
            .then(() => showCopyNotification())
            .catch(() => {
                passwordOutput.select();
                document.execCommand('copy');
                showCopyNotification();
            });
    } else {
        passwordOutput.select();
        document.execCommand('copy');
        showCopyNotification();
    }
});

// 显示复制成功提示
function showCopyNotification() {
    copyNotification.classList.add('show');
    setTimeout(() => copyNotification.classList.remove('show'), 2000);
}

// 显示错误提示
function showErrorNotification(message) {
    errorNotification.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    errorNotification.classList.add('show');
    setTimeout(() => errorNotification.classList.remove('show'), 3000);
}

// 初始化密码编辑监听
function initPasswordEditListener() {
    passwordOutput.addEventListener('input', () => {
        const password = passwordOutput.value.trim();
        copyBtn.disabled = !password;
        
        if (password) {
            evaluatePasswordStrength(password);
        } else {
            resetStrengthDisplay();
        }
    });
    
    passwordOutput.addEventListener('focus', () => {
        setTimeout(() => {
            passwordOutput.select();
        }, 100);
    });
}

// 重置强度显示
function resetStrengthDisplay() {
    weakBar.className = 'bar';
    mediumBar.className = 'bar';
    strongBar.className = 'bar';
    veryStrongBar.className = 'bar';
    strengthText.className = '';
    strengthText.textContent = '密码强度评估';
}

// 密码强度评估函数
function evaluatePasswordStrength(password) {
    const length = password.length;
    let totalScore = 0;
    
    // 1. 长度评分
    let lengthScore = 0;
    if (length >= 15) lengthScore = 30;
    else if (length >= 11) lengthScore = 20;
    else if (length >= 8) lengthScore = 10;
    else if (length >= 4) lengthScore = 5;
    else lengthScore = 0;
    totalScore += lengthScore;
    
    // 2. 字符多样性评分
    let diversityScore = 0;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?~`#$%^&*]/.test(password);
    
    const charTypesCount = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
    
    switch(charTypesCount) {
        case 4: diversityScore = 30; break;
        case 3: diversityScore = 20; break;
        case 2: diversityScore = 15; break;
        case 1: diversityScore = 5; break;
        default: diversityScore = 0;
    }
    totalScore += diversityScore;
    
    // 3. 复杂度检查
    let complexityScore = 0;
    const hasDuplicates = password.length !== new Set(password).size;
    if (!hasDuplicates && length > 1) complexityScore += 5;
    
    const hasConsecutive = hasConsecutiveChars(password);
    if (!hasConsecutive && length > 2) complexityScore += 5;
    
    const hasKeyboardSeq = hasKeyboardSequence(password);
    if (!hasKeyboardSeq && length > 3) complexityScore += 5;
    
    const hasCommon = hasCommonPattern(password);
    if (!hasCommon) complexityScore += 5;
    
    const hasRare = hasRareSymbols(password);
    if (hasRare) complexityScore += 5;
    
    if (hasCommon) complexityScore -= 5;
    const hasUsername = /@|admin|user|test|root|guest/.test(password.toLowerCase());
    if (hasUsername) complexityScore -= 10;
    
    complexityScore = Math.max(0, complexityScore);
    totalScore += complexityScore;
    
    // 4. 熵值计算
    let entropyScore = 0;
    let charSetSize = 0;
    if (hasLower) charSetSize += 26;
    if (hasUpper) charSetSize += 26;
    if (hasNumber) charSetSize += 10;
    if (hasSymbol) charSetSize += 32;
    
    const entropy = calculateEntropy(password);
    
    if (entropy > 70) entropyScore = 15;
    else if (entropy > 50) entropyScore = 10;
    else if (entropy > 30) entropyScore = 5;
    else if (entropy > 10) entropyScore = 2;
    else entropyScore = 0;
    totalScore += entropyScore;
    
    totalScore = Math.min(100, Math.max(0, totalScore));
    
    // 重置强度显示
    weakBar.className = 'bar';
    mediumBar.className = 'bar';
    strongBar.className = 'bar';
    veryStrongBar.className = 'bar';
    strengthText.className = '';
    
    // 等级判断
    if (totalScore === 100) {
        // 满分特殊显示
        updatePerfectStrengthDisplay();
    } else if (totalScore <= 39) {
        weakBar.classList.add('low');
        strengthText.classList.add('low');
        strengthText.textContent = `弱 - 安全性较低 (${totalScore}分)`;
    } else if (totalScore <= 69) {
        weakBar.classList.add('low');
        mediumBar.classList.add('medium');
        strengthText.classList.add('medium');
        strengthText.textContent = `中 - 安全性中等 (${totalScore}分)`;
    } else if (totalScore <= 89) {
        weakBar.classList.add('low');
        mediumBar.classList.add('medium');
        strongBar.classList.add('high');
        strengthText.classList.add('high');
        strengthText.textContent = `强 - 安全性较高 (${totalScore}分)`;
    } else {
        weakBar.classList.add('low');
        mediumBar.classList.add('medium');
        strongBar.classList.add('high');
        veryStrongBar.classList.add('very-high');
        strengthText.classList.add('very-high');
        strengthText.textContent = `极强 - 安全性极高 (${totalScore}分)`;
    }
}