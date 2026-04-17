class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error') this.clear();
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
            return;
        }
        if (this.currentOperand.replace(/[^0-9]/g, '').length >= 10) return;
        this.currentOperand = this.currentOperand.toString() + number.toString();
    }

    appendConstant(constant) {
        if (this.currentOperand === 'Error') this.clear();
        if (constant === 'pi') {
            this.currentOperand = Math.PI.toString();
        } else if (constant === 'e') {
            this.currentOperand = Math.E.toString();
        }
    }

    computeUnary(action) {
        if (this.currentOperand === 'Error') return;
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        let computation;
        switch (action) {
            case 'sin': computation = Math.sin(current); break;
            case 'cos': computation = Math.cos(current); break;
            case 'tan': computation = Math.tan(current); break;
            case 'sqrt':
                if (current < 0) { computation = 'Error'; break; }
                computation = Math.sqrt(current); 
                break;
            case 'log': 
                if (current <= 0) { computation = 'Error'; break; }
                computation = Math.log10(current); 
                break;
            case 'ln': 
                if (current <= 0) { computation = 'Error'; break; }
                computation = Math.log(current); 
                break;
            default: return;
        }

        if (computation !== 'Error') {
            computation = Math.round(computation * 100000000) / 100000000;
            this.currentOperand = computation.toString();
        } else {
            this.currentOperand = 'Error';
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') this.clear();
        if (this.currentOperand === '0' && operation === '-' && this.previousOperand === '') {
            this.currentOperand = '-';
            return;
        }
        if (this.currentOperand === '0' && this.currentOperand !== '-') {
            if (this.previousOperand !== '') {
                this.operation = operation;
            }
            return;
        }
        if (this.currentOperand === '-') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '-': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    return;
                }
                computation = prev / current; break;
            case '%': computation = prev % current; break;
            case 'xʸ': computation = Math.pow(prev, current); break;
            default: return;
        }
        
        computation = Math.round(computation * 100000000) / 100000000;
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        if (number === 'Error' || number === '-') return number;
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        const currentLength = this.currentOperandTextElement.innerText.length;
        if (currentLength > 8) {
            this.currentOperandTextElement.style.fontSize = '2rem';
        } else {
            this.currentOperandTextElement.style.fontSize = '3rem';
        }

        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }

        // Trigger pop animation
        this.currentOperandTextElement.classList.remove('animate-pop');
        void this.currentOperandTextElement.offsetWidth;
        this.currentOperandTextElement.classList.add('animate-pop');
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);
calculator.updateDisplay();

buttons.forEach(button => {
    button.addEventListener('click', () => {
        let action = button.dataset.action;
        
        if (button.classList.contains('number')) {
            calculator.appendNumber(button.dataset.number);
            calculator.updateDisplay();
        } else if (action === 'clear') {
            calculator.clear();
            calculator.updateDisplay();
        } else if (action === 'delete') {
            calculator.delete();
            calculator.updateDisplay();
        } else if (action === 'calculate') {
            calculator.compute();
            calculator.updateDisplay();
        } else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'].includes(action)) {
            calculator.computeUnary(action);
            calculator.updateDisplay();
        } else if (['pi', 'e'].includes(action)) {
            calculator.appendConstant(action);
            calculator.updateDisplay();
        } else {
            let displayOp = button.innerText;
            if (action === 'power') displayOp = 'xʸ';
            calculator.chooseOperation(displayOp);
            calculator.updateDisplay();
        }
    });
});

document.addEventListener('keydown', e => {
    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    } else if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    } else if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    } else if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    } else if (['+', '-', '%'].includes(e.key)) {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    } else if (e.key === '*' || e.key === 'x') {
        calculator.chooseOperation('×');
        calculator.updateDisplay();
    } else if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
    }
});
