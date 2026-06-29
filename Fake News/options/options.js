document.addEventListener('DOMContentLoaded', function() {
    const autoDetect = document.getElementById('autoDetect');
    const showIndicators = document.getElementById('showIndicators');
    const sensitivity = document.getElementById('sensitivity');
    const sensitivityValue = document.getElementById('sensitivityValue');
    const saveBtn = document.getElementById('saveBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Load saved settings
    chrome.storage.sync.get({
        autoDetect: true,
        showIndicators: true,
        sensitivity: 5
    }, function(items) {
        autoDetect.checked = items.autoDetect;
        showIndicators.checked = items.showIndicators;
        sensitivity.value = items.sensitivity;
        updateSensitivityValue();
    });

    sensitivity.addEventListener('input', updateSensitivityValue);

    function updateSensitivityValue() {
        const value = parseInt(sensitivity.value);
        let level = 'Low';
        if (value >= 7) level = 'High';
        else if (value >= 4) level = 'Medium';
        sensitivityValue.textContent = level;
    }

    saveBtn.addEventListener('click', function() {
        chrome.storage.sync.set({
            autoDetect: autoDetect.checked,
            showIndicators: showIndicators.checked,
            sensitivity: parseInt(sensitivity.value)
        }, function() {
            alert('Settings saved!');
        });
    });

    resetBtn.addEventListener('click', function() {
        autoDetect.checked = true;
        showIndicators.checked = true;
        sensitivity.value = 5;
        updateSensitivityValue();
    });
});