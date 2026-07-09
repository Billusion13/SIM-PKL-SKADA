/* ==========================================================================
   FORM COMPONENTS - Reusable Form Elements
   ========================================================================== */

// Form field generator
function generateFormField(config) {
    const { type, id, label, placeholder, required, options, value, readonly, rows } = config;
    
    let fieldHtml = '';
    
    if (type === 'select') {
        fieldHtml = `
            <div class="mb-4">
                <label class="block text-sm font-bold text-slate-700 mb-2">${label}${required ? ' <span class="text-danger">*</span>' : ''}</label>
                <select id="${id}" ${required ? 'required' : ''} class="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all">
                    <option value="">-- Pilih ${label} --</option>
                    ${options ? options.map(opt => `<option value="${opt.value}" ${opt.selected ? 'selected' : ''}>${opt.text}</option>`).join('') : ''}
                </select>
            </div>
        `;
    } else if (type === 'textarea') {
        fieldHtml = `
            <div class="mb-4">
                <label class="block text-sm font-bold text-slate-700 mb-2">${label}${required ? ' <span class="text-danger">*</span>' : ''}</label>
                <textarea id="${id}" ${required ? 'required' : ''} ${rows ? `rows="${rows}"` : ''} 
                    class="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none" 
                    placeholder="${placeholder || ''}">${value || ''}</textarea>
            </div>
        `;
    } else if (type === 'file') {
        fieldHtml = `
            <div class="mb-4">
                <label class="block text-sm font-bold text-slate-700 mb-2">${label}${required ? ' <span class="text-danger">*</span>' : ''}</label>
                <div class="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 hover:border-primary/50 cursor-pointer transition-all group">
                    <input type="file" id="${id}" ${required ? 'required' : ''} accept="${config.accept || '*/*'}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                    <div class="relative z-0 pointer-events-none">
                        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-50 group-hover:text-primary transition-colors text-slate-400">
                            <i class="fa-solid fa-cloud-arrow-up text-xl"></i>
                        </div>
                        <p class="text-sm font-semibold text-slate-700">Klik atau seret file ke sini</p>
                        <p class="text-xs text-slate-500 mt-1">${placeholder || 'Maksimal ukuran file 2MB'}</p>
                    </div>
                </div>
            </div>
        `;
    } else {
        fieldHtml = `
            <div class="mb-4">
                <label class="block text-sm font-bold text-slate-700 mb-2">${label}${required ? ' <span class="text-danger">*</span>' : ''}</label>
                <input type="${type || 'text'}" id="${id}" ${required ? 'required' : ''} ${readonly ? 'readonly' : ''} 
                    class="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" 
                    placeholder="${placeholder || ''}" value="${value || ''}">
            </div>
        `;
    }
    
    return fieldHtml;
}

// Form button generator
function generateFormButtons(config) {
    const { showSave, showEdit, showDelete, showCancel, onSave, onEdit, onDelete, onCancel } = config;
    
    return `
        <div class="flex gap-3 pt-4 border-t border-slate-200 mt-6">
            ${showSave ? `<button type="button" onclick="${onSave || 'handleSave()'}" class="px-6 py-2.5 bg-primary text-white rounded-lg font-semibold text-sm hover:bg-blue-700 transition shadow-md"><i class="fa-solid fa-save mr-2"></i> Simpan</button>` : ''}
            ${showEdit ? `<button type="button" onclick="${onEdit || 'handleEdit()'}" class="px-6 py-2.5 bg-amber-500 text-white rounded-lg font-semibold text-sm hover:bg-amber-600 transition shadow-md"><i class="fa-solid fa-edit mr-2"></i> Ubah</button>` : ''}
            ${showDelete ? `<button type="button" onclick="${onDelete || 'handleDelete()'}" class="px-6 py-2.5 bg-danger text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition shadow-md"><i class="fa-solid fa-trash mr-2"></i> Hapus</button>` : ''}
            ${showCancel ? `<button type="button" onclick="${onCancel || 'handleCancel()'}" class="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-semibold text-sm hover:bg-slate-200 transition"><i class="fa-solid fa-times mr-2"></i> Batal</button>` : ''}
            <button type="button" onclick="handleBack()" class="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg font-semibold text-sm hover:bg-slate-50 transition"><i class="fa-solid fa-arrow-left mr-2"></i> Kembali</button>
        </div>
    `;
}

// Table generator
function generateTable(config) {
    const { columns, data, onEdit, onDelete, showActions } = config;
    
    return `
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead class="bg-slate-50 text-slate-500 border-b">
                    <tr>
                        ${columns.map(col => `<th class="px-6 py-4 font-semibold">${col.label}</th>`).join('')}
                        ${showActions ? `<th class="px-6 py-4 font-semibold text-center">Aksi</th>` : ''}
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    ${data && data.length > 0 ? data.map((row, index) => `
                        <tr class="hover:bg-slate-50/50 transition-colors">
                            ${columns.map(col => `<td class="px-6 py-4">${row[col.field] || '-'}</td>`).join('')}
                            ${showActions ? `
                                <td class="px-6 py-4 text-center">
                                    <button onclick="${onEdit ? onEdit + '(' + index + ')' : 'handleEdit(' + index + ')'}" class="px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg border border-amber-100 hover:bg-amber-100 transition text-xs font-semibold mr-2"><i class="fa-solid fa-edit"></i></button>
                                    <button onclick="${onDelete ? onDelete + '(' + index + ')' : 'handleDelete(' + index + ')'}" class="px-3 py-1.5 bg-red-50 text-danger rounded-lg border border-red-100 hover:bg-red-100 transition text-xs font-semibold"><i class="fa-solid fa-trash"></i></button>
                                </td>
                            ` : ''}
                        </tr>
                    `).join('') : `
                        <tr>
                            <td colspan="${columns.length + (showActions ? 1 : 0)}" class="px-6 py-8 text-center text-slate-500">Tidak ada data yang tersedia.</td>
                        </tr>
                    `}
                </tbody>
            </table>
        </div>
    `;
}

// Notification helper
function showNotification(type, title, message) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const colors = {
        success: '#16a34a',
        error: '#dc2626',
        warning: '#eab308',
        info: '#2563eb'
    };
    
    Swal.fire({
        icon: type,
        title: title,
        text: message,
        confirmButtonColor: colors[type] || colors.info
    });
}

// Loading state helper
function showLoading(message = 'Memproses...') {
    return Swal.fire({
        title: message,
        html: '<div class="text-sm text-slate-500">Harap tunggu sebentar...</div>',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });
}

// Form validation helper
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('border-danger');
            isValid = false;
        } else {
            field.classList.remove('border-danger');
        }
    });
    
    return isValid;
}

// Get form data helper
function getFormData(formId) {
    const form = document.getElementById(formId);
    if (!form) return {};
    
    const data = {};
    const elements = form.elements;
    
    for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        if (el.name && !el.disabled) {
            data[el.name] = el.value;
        }
    }
    
    return data;
}

// Handle back button - navigate to dashboard
function handleBack() {
    const auth = localStorage.getItem('pklAuth');
    if (auth) {
        const parsed = JSON.parse(auth);
        const role = parsed.role;
        if (role) {
            // Navigate to dashboard
            window.location.hash = `#${role.toLowerCase()}/dashboard`;
            if (window.switchRole) {
                window.switchRole(role);
            }
        }
    }
}

window.generateFormField = generateFormField;
window.generateFormButtons = generateFormButtons;
window.generateTable = generateTable;
window.showNotification = showNotification;
window.showLoading = showLoading;
window.validateForm = validateForm;
window.getFormData = getFormData;
window.handleBack = handleBack;
