// 全局变量
let currentPart = 'welcomePage';
let q31Answer = null; // 金种子跳转答案
let surveyData = {};

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    loadDraft();
    setupEventListeners();
    updateProgress();
});

// 设置事件监听器
function setupEventListeners() {
    // Q1典型性自评
    document.getElementById('q1').addEventListener('change', function() {
        const otherInput = document.getElementById('q1_other');
        if (this.value === '6') {
            otherInput.classList.remove('d-none');
        } else {
            otherInput.classList.add('d-none');
        }
    });

    // Q6职业/身份
    document.getElementById('q6').addEventListener('change', function() {
        const otherInput = document.getElementById('q6_other');
        if (this.value === '8') {
            otherInput.classList.remove('d-none');
        } else {
            otherInput.classList.add('d-none');
        }
    });

    // Q31金种子跳转
    document.querySelectorAll('input[name="q31"]').forEach(radio => {
        radio.addEventListener('change', function() {
            q31Answer = this.value;
        });
    });

    // 多选题限制（最多3项）
    setupCheckboxLimit('q28', 3);
    setupCheckboxLimit('q32', 3);
    setupCheckboxLimit('q34', 3);
    setupCheckboxLimit('q36', 3);
    setupCheckboxLimit('breakthroughFactor', 2);
    setupCheckboxLimit('obstacle', 2);
    setupCheckboxLimit('help', 2);

    // 自动保存草稿
    document.querySelectorAll('input, select, textarea').forEach(element => {
        element.addEventListener('change', saveDraft);
        element.addEventListener('input', saveDraft);
    });
}

// 设置多选题限制
function setupCheckboxLimit(name, max) {
    const checkboxes = document.querySelectorAll(`input[id^="${name}_"]`);
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const checked = document.querySelectorAll(`input[id^="${name}_"]:checked`);
            if (checked.length > max) {
                this.checked = false;
                alert(`最多只能选择${max}项`);
            }
        });
    });
}

// 显示页面
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // 显示目标页面
    document.getElementById(pageId).classList.add('active');

    // 更新当前部分
    currentPart = pageId;

    // 更新进度条
    updateProgress();

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 更新进度条
function updateProgress() {
    const pages = ['welcomePage', 'part1', 'part2', 'part3Yes', 'part3No', 'part4', 'part5', 'completionPage'];
    const currentIndex = pages.indexOf(currentPart);
    const progress = ((currentIndex + 1) / pages.length) * 100;

    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('progressBar').setAttribute('aria-valuenow', progress);
    document.getElementById('progressPercent').textContent = Math.round(progress);
}

// 开始问卷
function startSurvey() {
    showPage('part1');
}

// 跳转到第三部分（根据Q31答案）
function goToPart3() {
    if (!validatePart2()) {
        return;
    }

    if (q31Answer === 'yes') {
        showPage('part3Yes');
    } else if (q31Answer === 'no') {
        showPage('part3No');
    } else {
        alert('请选择是否在奋斗过程中取得过突破性进展或获得过荣誉');
    }
}

// 跳转到第四部分
function goToPart4() {
    if (q31Answer === 'yes') {
        if (!validatePart3Yes()) {
            return;
        }
    } else {
        if (!validatePart3No()) {
            return;
        }
    }
    showPage('part4');
}

// 返回第三部分
function returnToPart3() {
    if (q31Answer === 'yes') {
        showPage('part3Yes');
    } else {
        showPage('part3No');
    }
}

// 验证第一部分
function validatePart1() {
    let isValid = true;

    // 验证必填的单选题
    for (let i = 1; i <= 16; i++) {
        if (i <= 8) {
            const element = document.getElementById(`q${i}`);
            if (element && element.value === '') {
                alert(`请完成Q${i}`);
                isValid = false;
                break;
            }
        } else {
            const radio = document.querySelector(`input[name="q${i}"]:checked`);
            if (!radio) {
                alert(`请完成Q${i}`);
                isValid = false;
                break;
            }
        }
    }

    return isValid;
}

// 验证第二部分
function validatePart2() {
    let isValid = true;

    // 验证Q17-Q27（矩阵题）
    for (let i = 17; i <= 27; i++) {
        const radio = document.querySelector(`input[name="q${i}"]:checked`);
        if (!radio) {
            alert(`请完成Q${i}`);
            isValid = false;
            break;
        }
    }

    if (!isValid) return false;

    // 验证Q28（多选题）
    const q28Checked = document.querySelectorAll('input[id^="q28_"]:checked');
    if (q28Checked.length === 0) {
        alert('请至少选择1项Q28');
        return false;
    }

    // 验证Q29
    const q29 = document.querySelector('input[name="q29"]:checked');
    if (!q29) {
        alert('请完成Q29');
        return false;
    }

    // 验证Q30
    const q30 = document.querySelector('input[name="q30"]:checked');
    if (!q30) {
        alert('请完成Q30');
        return false;
    }

    // 验证Q31
    const q31 = document.querySelector('input[name="q31"]:checked');
    if (!q31) {
        alert('请完成Q31');
        return false;
    }

    // 验证Q32（多选题）
    const q32Checked = document.querySelectorAll('input[id^="q32_"]:checked');
    if (q32Checked.length === 0) {
        alert('请至少选择1项Q32');
        return false;
    }

    // 验证Q33（排序题）
    const q33_1 = document.getElementById('q33_1').value;
    const q33_2 = document.getElementById('q33_2').value;
    const q33_3 = document.getElementById('q33_3').value;

    if (q33_1 === '' || q33_2 === '' || q33_3 === '') {
        alert('请完成Q33排序');
        return false;
    }

    // 检查是否有重复
    if (q33_1 === q33_2 || q33_1 === q33_3 || q33_2 === q33_3) {
        alert('Q33排序不能有重复选项');
        return false;
    }

    return isValid;
}

// 验证第三部分（是）
function validatePart3Yes() {
    const breakthroughTime = document.getElementById('breakthroughTime').value;
    const breakthroughContent = document.getElementById('breakthroughContent').value;
    const breakthroughMeaning = document.getElementById('breakthroughMeaning').value;
    const messageToYouth = document.getElementById('messageToYouth').value;

    if (breakthroughTime === '') {
        alert('请填写突破时间');
        return false;
    }

    if (breakthroughContent === '') {
        alert('请填写突破内容');
        return false;
    }

    if (breakthroughContent.length < 50) {
        alert('突破内容请至少填写50字');
        return false;
    }

    if (breakthroughMeaning === '') {
        alert('请选择突破的意义');
        return false;
    }

    const factorsChecked = document.querySelectorAll('input[id^="breakthroughFactor"]:checked');
    if (factorsChecked.length === 0) {
        alert('请至少选择1项关键因素');
        return false;
    }

    if (factorsChecked.length > 2) {
        alert('关键因素最多选择2项');
        return false;
    }

    if (messageToYouth === '') {
        alert('请填写对青年的一句话');
        return false;
    }

    return true;
}

// 验证第三部分（否）
function validatePart3No() {
    const obstaclesChecked = document.querySelectorAll('input[id^="obstacle"]:checked');
    if (obstaclesChecked.length === 0) {
        alert('请至少选择1项阻碍因素');
        return false;
    }

    if (obstaclesChecked.length > 2) {
        alert('阻碍因素最多选择2项');
        return false;
    }

    const helpChecked = document.querySelectorAll('input[id^="help"]:checked');
    if (helpChecked.length === 0) {
        alert('请至少选择1项希望得到的帮助');
        return false;
    }

    if (helpChecked.length > 2) {
        alert('希望得到的帮助最多选择2项');
        return false;
    }

    const environmentIdea = document.getElementById('environmentIdea').value;
    if (environmentIdea === '') {
        alert('请填写您认为什么样的环境最能激发青年奋斗精神');
        return false;
    }

    return true;
}

// 验证第四部分
function validatePart4() {
    // 验证Q34（多选题）
    const q34Checked = document.querySelectorAll('input[id^="q34_"]:checked');
    if (q34Checked.length === 0) {
        alert('请至少选择1项Q34');
        return false;
    }

    // 验证Q35
    const q35 = document.getElementById('q35').value;
    if (q35 === '') {
        alert('请完成Q35');
        return false;
    }

    // 验证Q36（多选题）
    const q36Checked = document.querySelectorAll('input[id^="q36_"]:checked');
    if (q36Checked.length === 0) {
        alert('请至少选择1项Q36');
        return false;
    }

    return true;
}

// 收集数据
function collectData() {
    surveyData = {
        timestamp: new Date().toISOString(),
        q1: document.getElementById('q1').value,
        q1_other: document.getElementById('q1_other').value,
        q2: document.getElementById('q2').value,
        q3: document.getElementById('q3').value,
        q4: document.getElementById('q4').value,
        q5: document.getElementById('q5').value,
        q6: document.getElementById('q6').value,
        q6_other: document.getElementById('q6_other').value,
        q7: document.getElementById('q7').value,
        q8: document.getElementById('q8').value,
    };

    // 收集Q9-Q14（矩阵题）
    for (let i = 9; i <= 14; i++) {
        const radio = document.querySelector(`input[name="q${i}"]:checked`);
        surveyData[`q${i}`] = radio ? radio.value : '';
    }

    surveyData.q15 = document.getElementById('q15').value;
    surveyData.q16 = document.getElementById('q16').value;

    // 收集Q17-Q27（矩阵题）
    for (let i = 17; i <= 27; i++) {
        const radio = document.querySelector(`input[name="q${i}"]:checked`);
        surveyData[`q${i}`] = radio ? radio.value : '';
    }

    // 收集Q28（多选题）
    surveyData.q28 = [];
    document.querySelectorAll('input[id^="q28_"]:checked').forEach(checkbox => {
        surveyData.q28.push(checkbox.value);
    });

    // 收集Q29
    const q29 = document.querySelector('input[name="q29"]:checked');
    surveyData.q29 = q29 ? q29.value : '';

    // 收集Q30
    const q30 = document.querySelector('input[name="q30"]:checked');
    surveyData.q30 = q30 ? q30.value : '';

    // 收集Q31
    const q31 = document.querySelector('input[name="q31"]:checked');
    surveyData.q31 = q31 ? q31.value : '';

    // 收集Q32（多选题）
    surveyData.q32 = [];
    document.querySelectorAll('input[id^="q32_"]:checked').forEach(checkbox => {
        surveyData.q32.push(checkbox.value);
    });

    // 收集Q33（排序题）
    surveyData.q33 = {
        rank1: document.getElementById('q33_1').value,
        rank2: document.getElementById('q33_2').value,
        rank3: document.getElementById('q33_3').value
    };

    // 根据Q31答案收集第三部分数据
    if (surveyData.q31 === 'yes') {
        surveyData.breakthroughTime = document.getElementById('breakthroughTime').value;
        surveyData.breakthroughContent = document.getElementById('breakthroughContent').value;
        surveyData.breakthroughMeaning = document.getElementById('breakthroughMeaning').value;
        surveyData.breakthroughFactors = [];
        document.querySelectorAll('input[id^="breakthroughFactor"]:checked').forEach(checkbox => {
            surveyData.breakthroughFactors.push(checkbox.value);
        });
        surveyData.messageToYouth = document.getElementById('messageToYouth').value;
    } else {
        surveyData.obstacles = [];
        document.querySelectorAll('input[id^="obstacle"]:checked').forEach(checkbox => {
            surveyData.obstacles.push(checkbox.value);
        });
        surveyData.helpNeeded = [];
        document.querySelectorAll('input[id^="help"]:checked').forEach(checkbox => {
            surveyData.helpNeeded.push(checkbox.value);
        });
        surveyData.environmentIdea = document.getElementById('environmentIdea').value;
    }

    // 收集Q34（多选题）
    surveyData.q34 = [];
    document.querySelectorAll('input[id^="q34_"]:checked').forEach(checkbox => {
        surveyData.q34.push(checkbox.value);
    });

    // 收集Q35
    surveyData.q35 = document.getElementById('q35').value;

    // 收集Q36（多选题）
    surveyData.q36 = [];
    document.querySelectorAll('input[id^="q36_"]:checked').forEach(checkbox => {
        surveyData.q36.push(checkbox.value);
    });

    // 收集联系方式
    surveyData.contactName = document.getElementById('contactName').value;
    surveyData.contactPhone = document.getElementById('contactPhone').value;
}

// 提交问卷
function submitSurvey() {
    if (!validatePart4()) {
        return;
    }

    // 收集数据
    collectData();

    // 保存到本地存储
    localStorage.setItem('surveyData', JSON.stringify(surveyData));

    // 显示完成页
    showPage('completionPage');

    // 清除草稿
    localStorage.removeItem('surveyDraft');
}

// 保存草稿
function saveDraft() {
    const draft = {
        q1: document.getElementById('q1').value,
        q1_other: document.getElementById('q1_other').value,
        q2: document.getElementById('q2').value,
        q3: document.getElementById('q3').value,
        q4: document.getElementById('q4').value,
        q5: document.getElementById('q5').value,
        q6: document.getElementById('q6').value,
        q6_other: document.getElementById('q6_other').value,
        q7: document.getElementById('q7').value,
        q8: document.getElementById('q8').value,
        currentPart: currentPart
    };

    localStorage.setItem('surveyDraft', JSON.stringify(draft));
}

// 加载草稿
function loadDraft() {
    const draft = localStorage.getItem('surveyDraft');
    if (draft) {
        const data = JSON.parse(draft);

        // 恢复数据
        if (data.q1) {
            document.getElementById('q1').value = data.q1;
            if (data.q1 === '6') {
                document.getElementById('q1_other').classList.remove('d-none');
            }
        }
        if (data.q1_other) {
            document.getElementById('q1_other').value = data.q1_other;
        }
        if (data.q2) document.getElementById('q2').value = data.q2;
        if (data.q3) document.getElementById('q3').value = data.q3;
        if (data.q4) document.getElementById('q4').value = data.q4;
        if (data.q5) document.getElementById('q5').value = data.q5;
        if (data.q6) {
            document.getElementById('q6').value = data.q6;
            if (data.q6 === '8') {
                document.getElementById('q6_other').classList.remove('d-none');
            }
        }
        if (data.q6_other) {
            document.getElementById('q6_other').value = data.q6_other;
        }
        if (data.q7) document.getElementById('q7').value = data.q7;
        if (data.q8) document.getElementById('q8').value = data.q8;
    }
}

// 导出数据
function exportData(format) {
    const data = localStorage.getItem('surveyData');
    if (!data) {
        alert('没有可导出的数据');
        return;
    }

    const surveyData = JSON.parse(data);

    if (format === 'json') {
        exportJSON(surveyData);
    } else if (format === 'excel') {
        exportExcel(surveyData);
    }
}

// 导出为JSON
function exportJSON(data) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_data_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// 导出为Excel（CSV格式）
function exportExcel(data) {
    let csv = '';

    // 创建表头
    csv += '题目,答案\n';

    // 添加数据
    for (const [key, value] of Object.entries(data)) {
        if (key === 'q28' || key === 'q32' || key === 'q34' || key === 'q36' || key === 'breakthroughFactors' || key === 'obstacles' || key === 'helpNeeded') {
            // 多选题
            csv += `${key},"${value.join(', ')}"\n`;
        } else if (key === 'q33') {
            // 排序题
            csv += `Q33-第1位,${value.rank1}\n`;
            csv += `Q33-第2位,${value.rank2}\n`;
            csv += `Q33-第3位,${value.rank3}\n`;
        } else if (key === 'breakthroughContent' || key === 'messageToYouth' || key === 'environmentIdea') {
            // 长文本
            csv += `${key},"${value.replace(/"/g, '""')}"\n`;
        } else {
            // 普通字段
            csv += `${key},${value}\n`;
        }
    }

    // 添加BOM以支持中文
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_data_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// 重新开始
function restartSurvey() {
    // 清除所有数据
    localStorage.removeItem('surveyData');
    localStorage.removeItem('surveyDraft');

    // 清除表单
    document.querySelectorAll('input, select, textarea').forEach(element => {
        if (element.type === 'radio' || element.type === 'checkbox') {
            element.checked = false;
        } else {
            element.value = '';
        }
    });

    // 隐藏"其他"输入框
    document.getElementById('q1_other').classList.add('d-none');
    document.getElementById('q6_other').classList.add('d-none');

    // 重置变量
    currentPart = 'welcomePage';
    q31Answer = null;
    surveyData = {};

    // 返回欢迎页
    showPage('welcomePage');
}