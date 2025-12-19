const priceInput = document.getElementById("price");
const rateInput = document.getElementById("rate");

const workDaySelect = document.getElementById("workDayLength");
const customWorkDayInput = document.getElementById("customWorkDay");

const scheduleSelect = document.getElementById("schedule");

const avgWorkingDaysInput = document.getElementById("avgWorkingDays");
const pricePerOrderInput = document.getElementById("pricePerOrder");

const resultDiv = document.getElementById("result");
const explanationDiv = document.getElementById("explanation");

const hourlyAndFixedFields = document.getElementById("hourlyAndFixedFields");
const orderFields = document.getElementById("orderFields");

const dayLengthSection = document.getElementById("dayLengthSection");
const scheduleSection = document.getElementById("scheduleSection");

//Вспомогательные функции чтобы не мучаться

function getPayType() {
    return document.querySelector('input[name="payType"]:checked')?.value;
}

function getWorkDayLength() {
    if (workDaySelect.value === "custom") {
        return Number(customWorkDayInput.value);
    }
    return Number(workDaySelect.value);
}

function getWorkingDaysPerMonth(schedule) {
    switch (schedule) {
        case "2_2": return 15;
        case "5_2": return 22;
        case "6_1": return 26;
        default: return null;
    }
}


//Видимость полей дня и графика
function updateWorkFieldsVisibility() {
    const payType = getPayType();
    const workDaySection = document.getElementById('workDayLength').closest('label').parentElement;
    const scheduleSection = document.getElementById('schedule').closest('label').parentElement;

    if (payType === "hourly") {
        //Почасовая
        workDaySection.hidden = false;
        scheduleSection.hidden = true;
    } else if (payType === "fixed") {
        //Фиксированная
        workDaySection.hidden = true;
        scheduleSection.hidden = false;
    } else {
        //За заказ
        workDaySection.hidden = false;
        scheduleSection.hidden = false;
    }
}

//Управление интерфейсом

//Тип оплаты
document.querySelectorAll('input[name="payType"]').forEach(radio => {
    radio.addEventListener("change", () => {
        const type = getPayType();

        if (type === "perOrder") {
            hourlyAndFixedFields.hidden = true;
            orderFields.hidden = false;
        } else {
            hourlyAndFixedFields.hidden = false;
            orderFields.hidden = true;
            
            if (type === "hourly") {
                dayLengthSection.hidden = false;
                scheduleSection.hidden = true;
            } else if (type === "fixed") {
                dayLengthSection.hidden = true;
                scheduleSection.hidden = false;
            }
        }

        calculate();
    });
});

//Длина рабочего дня
workDaySelect.addEventListener("change", () => {
    customWorkDayInput.hidden = workDaySelect.value !== "custom";
    calculate();
});

//График работы
scheduleSelect.addEventListener("change", calculate);

//Мгновенный пересчёт
document.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", calculate);
});

//Основной расчёт

function calculate() {
    const price = Number(priceInput.value);
    if (price <= 0) {
        clearResult();
        return;
    }

    const payType = getPayType();
    let daysResult = null;

    //За заказ
    if (payType === "perOrder") {
        const avgDays = Number(avgWorkingDaysInput.value);
        const orderPay = Number(pricePerOrderInput.value);

        if (avgDays <= 0 || orderPay <= 0) {
            clearResult();
            return;
        }

        const ordersNeeded = price / orderPay;
        daysResult = ordersNeeded * avgDays;
    }

    //Почасовая/фиксированная
    else {
    const rate = Number(rateInput.value);
    const workingDays = getWorkingDaysPerMonth(scheduleSelect.value);

    if (rate <= 0 || !workingDays) {
        clearResult();
        return;
    }

    if (payType === "hourly") {
        const workDayLength = getWorkDayLength();
        if (workDayLength <= 0) {
            clearResult();
            return;
        }

        const monthlyIncome = rate * workDayLength * workingDays;
        daysResult = (price / monthlyIncome) * workingDays;
    }

    if (payType === "fixed") {
        const monthFraction = price / rate;
        daysResult = monthFraction * workingDays;
    }
}

    showResult(daysResult);
}

//Вывод

function showResult(days) {
    resultDiv.textContent = `Результат: ${days.toFixed(2)} дней`;

    explanationDiv.textContent =
        `При заданных условиях данная покупка эквивалентна примерно ${days.toFixed(2)} рабочим дням.`;
}

function clearResult() {
    resultDiv.textContent = "";
    explanationDiv.textContent = "";
}

//Сброс 
function resetForm() {
    document.querySelectorAll("input").forEach(input => {
        if (input.type === "radio") {
            input.checked = input.value === "hourly";
        } else {
            input.value = "";
        }
    });

    workDaySelect.value = "8";
    customWorkDayInput.hidden = true;
    scheduleSelect.value = "5_2";

    hourlyAndFixedFields.hidden = false;
    orderFields.hidden = true;
    dayLengthSection.hidden = false;  
    scheduleSection.hidden = true;     

    clearResult();
}
