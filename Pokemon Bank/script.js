// ===========================
// VARIABLES GLOBALES
// ===========================
let currentUser = {
  name: '',
  pin: '',
  accountNumber: '',
  balance: 1000.00,
  transactions: []
};

let pinInput = '';
let selectedService = '';
let statsChart = null;
let allUsers = {}; // Almacena todos los usuarios

// ===========================
// FUNCIONES DE ALMACENAMIENTO
// ===========================
function loadAllUsers() {
  const stored = localStorage.getItem('pokemonBankUsers');
  if (stored) {
    allUsers = JSON.parse(stored);
  }
}

function saveAllUsers() {
  localStorage.setItem('pokemonBankUsers', JSON.stringify(allUsers));
}

function saveCurrentUser() {
  const userKey = `${currentUser.name.toLowerCase()}-${currentUser.pin}`;
  allUsers[userKey] = {
    name: currentUser.name,
    pin: currentUser.pin,
    accountNumber: currentUser.accountNumber,
    balance: currentUser.balance,
    transactions: currentUser.transactions
  };
  saveAllUsers();
}

function loadUser(name, pin) {
  const userKey = `${name.toLowerCase()}-${pin}`;
  return allUsers[userKey] || null;
}

// ===========================
// FUNCIONES DE LOGIN
// ===========================
function addDigit(digit) {
  if (pinInput.length < 4) {
    pinInput += digit;
    document.getElementById('pinDisplay').value = pinInput;
  }
}

function clearPin() {
  pinInput = pinInput.slice(0, -1);
  document.getElementById('pinDisplay').value = pinInput;
}

function validatePin() {
  const name = document.getElementById('clientName').value.trim();
  
  if (!name) {
    swal("Error", "Por favor ingrese su nombre", "error");
    return;
  }
  
  if (pinInput.length !== 4) {
    swal("Error", "El PIN debe tener 4 dígitos", "error");
    return;
  }
  
  // Intentar cargar usuario existente
  const existingUser = loadUser(name, pinInput);
  
  if (existingUser) {
    // Usuario existente - cargar sus datos
    currentUser = { ...existingUser };
    swal("¡Bienvenido de nuevo!", `Hola ${currentUser.name}\nÚltimo saldo: $${currentUser.balance.toFixed(2)}`, "success");
  } else {
    // Nuevo usuario - crear cuenta
    currentUser.name = name;
    currentUser.pin = pinInput;
    currentUser.accountNumber = generateAccountNumber();
    currentUser.balance = 1000.00;
    currentUser.transactions = [];
    
    // Guardar nuevo usuario
    saveCurrentUser();
    
    swal("¡Bienvenido!", `Hola ${currentUser.name}\nCuenta nueva creada con saldo inicial de $1000.00`, "success");
  }
  
  // Limpiar PIN
  pinInput = '';
  document.getElementById('pinDisplay').value = '';
  
  // Mostrar pantalla principal
  showMain();
}

function generateAccountNumber() {
  return 'PKM-' + Math.floor(100000 + Math.random() * 900000);
}

// ===========================
// NAVEGACIÓN ENTRE PANTALLAS
// ===========================
function hideAllScreens() {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(screen => screen.classList.add('hidden'));
}

function showMain() {
  hideAllScreens();
  document.getElementById('mainScreen').classList.remove('hidden');
  
  // Actualizar información de cuenta
  document.getElementById('accountHolder').textContent = currentUser.name;
  document.getElementById('accountNumber').textContent = currentUser.accountNumber;
}

function showDeposit() {
  hideAllScreens();
  document.getElementById('depositScreen').classList.remove('hidden');
  document.getElementById('depositAmount').value = '';
}

function showWithdrawal() {
  hideAllScreens();
  document.getElementById('withdrawalScreen').classList.remove('hidden');
  document.getElementById('withdrawalAmount').value = '';
  document.getElementById('availableBalance').textContent = currentUser.balance.toFixed(2);
}

function showBalance() {
  hideAllScreens();
  document.getElementById('balanceScreen').classList.remove('hidden');
  document.getElementById('balanceDisplayAmount').textContent = currentUser.balance.toFixed(2);
}

function showServices() {
  hideAllScreens();
  document.getElementById('servicesScreen').classList.remove('hidden');
}

function showHistory() {
  hideAllScreens();
  document.getElementById('historyScreen').classList.remove('hidden');
  displayTransactions();
}

function showStatistics() {
  hideAllScreens();
  document.getElementById('statisticsScreen').classList.remove('hidden');
  renderStatistics();
}

function logout() {
  swal({
    title: "¿Cerrar sesión?",
    text: "¿Está seguro que desea salir?",
    icon: "warning",
    buttons: ["Cancelar", "Salir"],
    dangerMode: true,
  }).then((willLogout) => {
    if (willLogout) {
      // Resetear datos
      currentUser = {
        name: '',
        pin: '',
        accountNumber: '',
        balance: 1000.00,
        transactions: []
      };
      
      // Limpiar formulario de login
      document.getElementById('clientName').value = '';
      pinInput = '';
      document.getElementById('pinDisplay').value = '';
      
      // Mostrar pantalla de login
      hideAllScreens();
      document.getElementById('loginScreen').classList.remove('hidden');
      
      swal("¡Hasta pronto!", "Sesión cerrada correctamente", "success");
    }
  });
}

// ===========================
// FUNCIONES DE TRANSACCIONES
// ===========================
function processDeposit() {
  const amount = parseFloat(document.getElementById('depositAmount').value);
  
  if (!amount || amount <= 0) {
    swal("Error", "Por favor ingrese un monto válido", "error");
    return;
  }
  
  // Actualizar saldo
  currentUser.balance += amount;
  
  // Registrar transacción
  addTransaction('Depósito', amount, 'deposit');
  
  // Guardar usuario actualizado
  saveCurrentUser();
  
  swal("¡Éxito!", `Depósito de $${amount.toFixed(2)} realizado correctamente\nNuevo saldo: $${currentUser.balance.toFixed(2)}`, "success");
  
  // Volver al menú principal
  setTimeout(() => showMain(), 1500);
}

function processWithdrawal() {
  const amount = parseFloat(document.getElementById('withdrawalAmount').value);
  
  if (!amount || amount <= 0) {
    swal("Error", "Por favor ingrese un monto válido", "error");
    return;
  }
  
  if (amount > currentUser.balance) {
    swal("Saldo insuficiente", "No tiene fondos suficientes para realizar este retiro", "error");
    return;
  }
  
  // Actualizar saldo
  currentUser.balance -= amount;
  
  // Registrar transacción
  addTransaction('Retiro', amount, 'withdrawal');
  
  // Guardar usuario actualizado
  saveCurrentUser();
  
  swal("¡Éxito!", `Retiro de $${amount.toFixed(2)} realizado correctamente\nNuevo saldo: $${currentUser.balance.toFixed(2)}`, "success");
  
  // Volver al menú principal
  setTimeout(() => showMain(), 1500);
}

function addTransaction(type, amount, category) {
  const transaction = {
    type: type,
    amount: amount,
    category: category,
    date: new Date().toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    balance: currentUser.balance
  };
  
  currentUser.transactions.unshift(transaction);
}

// ===========================
// PAGO DE SERVICIOS
// ===========================
function selectService(serviceType, serviceName) {
  selectedService = serviceName;
  document.getElementById('selectedServiceName').textContent = serviceName;
  document.getElementById('servicePaymentModal').classList.remove('hidden');
  document.getElementById('serviceAmount').value = '';
}

function closeServiceModal() {
  document.getElementById('servicePaymentModal').classList.add('hidden');
  selectedService = '';
}

function confirmServicePayment() {
  const amount = parseFloat(document.getElementById('serviceAmount').value);
  
  if (!amount || amount <= 0) {
    swal("Error", "Por favor ingrese un monto válido", "error");
    return;
  }
  
  if (amount > currentUser.balance) {
    swal("Saldo insuficiente", "No tiene fondos suficientes para realizar este pago", "error");
    return;
  }
  
  // Actualizar saldo
  currentUser.balance -= amount;
  
  // Registrar transacción
  addTransaction(`Pago de ${selectedService}`, amount, 'service');
  
  // Guardar usuario actualizado
  saveCurrentUser();
  
  closeServiceModal();
  
  swal("¡Pago exitoso!", `Pago de $${amount.toFixed(2)} para ${selectedService} realizado correctamente\nNuevo saldo: $${currentUser.balance.toFixed(2)}`, "success");
  
  // Volver al menú principal
  setTimeout(() => showMain(), 1500);
}

// ===========================
// HISTORIAL DE TRANSACCIONES
// ===========================
function displayTransactions() {
  const transactionList = document.getElementById('transactionList');
  
  if (currentUser.transactions.length === 0) {
    transactionList.innerHTML = '<div class="alert alert-info">No hay transacciones registradas</div>';
    return;
  }
  
  let html = '';
  currentUser.transactions.forEach(transaction => {
    const cssClass = transaction.category === 'deposit' ? '' : 'withdrawal';
    const icon = transaction.category === 'deposit' ? 'fa-arrow-up' : 'fa-arrow-down';
    const color = transaction.category === 'deposit' ? '#28a745' : '#dc3545';
    
    html += `
      <div class="transaction-item ${cssClass}">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <i class="fas ${icon}" style="color: ${color}; margin-right: 10px;"></i>
            <strong>${transaction.type}</strong>
          </div>
          <div class="text-right">
            <div style="font-size: 1.2rem; font-weight: bold; color: ${color};">
              ${transaction.category === 'deposit' ? '+' : '-'}$${transaction.amount.toFixed(2)}
            </div>
            <small class="text-muted">${transaction.date}</small>
          </div>
        </div>
        <div class="mt-2 text-right">
          <small>Saldo: $${transaction.balance.toFixed(2)}</small>
        </div>
      </div>
    `;
  });
  
  transactionList.innerHTML = html;
}

// ===========================
// EXPORTAR PDF
// ===========================
function exportPDF() {
  if (currentUser.transactions.length === 0) {
    swal("Sin datos", "No hay transacciones para exportar", "info");
    return;
  }
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(20);
  doc.setTextColor(59, 76, 202);
  doc.text('POKÉMON BANK', 105, 20, { align: 'center' });
  
  // Información de cuenta
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Titular: ${currentUser.name}`, 20, 40);
  doc.text(`Cuenta: ${currentUser.accountNumber}`, 20, 50);
  doc.text(`Saldo actual: $${currentUser.balance.toFixed(2)}`, 20, 60);
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 20, 70);
  
  // Línea separadora
  doc.setDrawColor(255, 203, 5);
  doc.setLineWidth(1);
  doc.line(20, 75, 190, 75);
  
  // Transacciones
  doc.setFontSize(14);
  doc.text('Historial de Transacciones', 20, 85);
  
  let yPos = 95;
  doc.setFontSize(10);
  
  currentUser.transactions.forEach((transaction, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const sign = transaction.category === 'deposit' ? '+' : '-';
    const color = transaction.category === 'deposit' ? [40, 167, 69] : [220, 53, 69];
    
    doc.setTextColor(0, 0, 0);
    doc.text(`${transaction.date}`, 20, yPos);
    doc.text(`${transaction.type}`, 20, yPos + 5);
    
    doc.setTextColor(...color);
    doc.text(`${sign}$${transaction.amount.toFixed(2)}`, 150, yPos);
    
    doc.setTextColor(100, 100, 100);
    doc.text(`Saldo: $${transaction.balance.toFixed(2)}`, 150, yPos + 5);
    
    yPos += 15;
  });
  
  // Guardar PDF
  doc.save(`PokemonBank_${currentUser.accountNumber}_${Date.now()}.pdf`);
  
  swal("¡Exportado!", "El PDF se ha descargado correctamente", "success");
}

// ===========================
// ESTADÍSTICAS
// ===========================
function renderStatistics() {
  const ctx = document.getElementById('statsChart').getContext('2d');
  
  // Destruir gráfica anterior si existe
  if (statsChart) {
    statsChart.destroy();
  }
  
  if (currentUser.transactions.length === 0) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = '16px Segoe UI';
    ctx.fillStyle = '#6c757d';
    ctx.textAlign = 'center';
    ctx.fillText('No hay transacciones para mostrar', ctx.canvas.width / 2, ctx.canvas.height / 2);
    return;
  }
  
  // Calcular totales por categoría
  let deposits = 0;
  let withdrawals = 0;
  let services = 0;
  
  currentUser.transactions.forEach(transaction => {
    if (transaction.category === 'deposit') {
      deposits += transaction.amount;
    } else if (transaction.category === 'withdrawal') {
      withdrawals += transaction.amount;
    } else if (transaction.category === 'service') {
      services += transaction.amount;
    }
  });
  
  // Crear gráfica
  statsChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Depósitos', 'Retiros', 'Servicios'],
      datasets: [{
        data: [deposits, withdrawals, services],
        backgroundColor: [
          '#28a745',
          '#dc3545',
          '#ffc107'
        ],
        borderColor: [
          '#ffffff',
          '#ffffff',
          '#ffffff'
        ],
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            font: {
              size: 14,
              family: 'Segoe UI'
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              let label = context.label || '';
              if (label) {
                label += ': ';
              }
              label += '$' + context.parsed.toFixed(2);
              return label;
            }
          }
        }
      }
    }
  });
}

// ===========================
// INICIALIZACIÓN
// ===========================
document.addEventListener('DOMContentLoaded', function() {
  // Cargar usuarios guardados
  loadAllUsers();
  
  // Asegurar que solo se muestre la pantalla de login al inicio
  hideAllScreens();
  document.getElementById('loginScreen').classList.remove('hidden');
  
  // Permitir Enter en el campo de nombre
  document.getElementById('clientName').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      document.getElementById('pinDisplay').focus();
    }
  });
  
  // Permitir ingreso de números con el teclado en el PIN
  document.getElementById('pinDisplay').addEventListener('keypress', function(e) {
    // Solo permitir números del 0-9
    if (e.key >= '0' && e.key <= '9') {
      e.preventDefault(); // Prevenir el comportamiento por defecto
      addDigit(e.key);
    }
    // Permitir Enter para validar
    if (e.key === 'Enter') {
      validatePin();
    }
  });
  
  // Permitir tecla Backspace para borrar en el PIN
  document.getElementById('pinDisplay').addEventListener('keydown', function(e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      clearPin();
    }
  });
  
  // Permitir Enter en campos de monto
  const amountFields = ['depositAmount', 'withdrawalAmount', 'serviceAmount'];
  amountFields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          if (fieldId === 'depositAmount') processDeposit();
          else if (fieldId === 'withdrawalAmount') processWithdrawal();
          else if (fieldId === 'serviceAmount') confirmServicePayment();
        }
      });
    }
  });
});