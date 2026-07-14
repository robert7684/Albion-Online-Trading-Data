/**
 * Data Table Component
 */
const DataTable = {
  render(container, options) {
    const { columns, data, pagination, sortBy, sortDir, onSort, onPageChange, id } = options;

    let html = `<div class="table-container"><table class="table" ${id ? `id="${id}"` : ''}>`;

    // Header
    html += '<thead><tr>';
    columns.forEach(col => {
      let sortIcon = '';
      if (col.sortable) {
        if (sortBy === col.key) {
          sortIcon = sortDir === 'asc' ? '<i data-lucide="chevron-up" style="margin-left:4px;"></i>' : '<i data-lucide="chevron-down" style="margin-left:4px;"></i>';
        } else {
          sortIcon = '<i data-lucide="chevrons-up-down" style="margin-left:4px; opacity:0.3;"></i>';
        }
      }
      
      html += `<th data-key="${col.key}" ${col.sortable ? 'class="sortable"' : ''} style="${col.align ? `text-align:${col.align};` : ''}">
        <div style="display:flex; align-items:center; ${col.align === 'right' ? 'justify-content:flex-end;' : ''}">
          ${col.label} ${sortIcon}
        </div>
      </th>`;
    });
    html += '</tr></thead>';

    // Body
    html += '<tbody>';
    if (!data || data.length === 0) {
      html += `<tr><td colspan="${columns.length}" class="text-center text-muted" style="padding:var(--space-8);">No data available</td></tr>`;
    } else {
      data.forEach(row => {
        html += '<tr class="table-row">';
        columns.forEach(col => {
          const val = row[col.key];
          const content = col.render ? col.render(val, row) : escapeHtml(String(val));
          html += `<td style="${col.align ? `text-align:${col.align};` : ''}">${content}</td>`;
        });
        html += '</tr>';
      });
    }
    html += '</tbody></table></div>';

    container.innerHTML = html;
    
    // Init icons
    if (window.lucide) lucide.createIcons({ root: container });

    // Sort listeners
    if (onSort) {
      container.querySelectorAll('th.sortable').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.dataset.key;
          const newDir = sortBy === key && sortDir === 'asc' ? 'desc' : 'asc';
          onSort(key, newDir);
        });
      });
    }
  },

  skeleton(container, rows = 5, cols = 4) {
    let html = `<div class="table-container"><table class="table"><thead><tr>`;
    for (let i=0; i<cols; i++) html += `<th><div style="height:1rem; background:var(--color-border); border-radius:4px; width:60%;"></div></th>`;
    html += `</tr></thead><tbody>`;
    for (let i=0; i<rows; i++) {
      html += `<tr>`;
      for (let j=0; j<cols; j++) html += `<td><div style="height:1rem; background:var(--color-bg-surface-elevated); border-radius:4px; width:${Math.random()*40 + 40}%;"></div></td>`;
      html += `</tr>`;
    }
    html += `</tbody></table></div>`;
    container.innerHTML = html;
  }
};

window.DataTable = DataTable;
