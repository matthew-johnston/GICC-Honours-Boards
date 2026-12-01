// ========================================================
// GREEN ISLAND CRICKET CLUB - BOARD RENDERING & PAGINATION
// ========================================================

(function (window) {
  'use strict';

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Slice sheet data into virtual boards based on visual columns and capacity.
   * Large boards (Batting Centuries & Bowling Records) span multiple boards.
   */
  function buildVirtualBoards(sheetsMap) {
    const config = window.BOARD_CONFIG || { tabs: [] };
    const virtualBoards = [];

    config.tabs.forEach((tab) => {
      const sheetData = sheetsMap[tab.name] || { items: [] };
      const rawItems = sheetData.items || [];
      const visualColumns = tab.visualColumns || 2;
      const rowsPerColumn = tab.rowsPerColumn || 22;
      const itemsPerPage = visualColumns * rowsPerColumn;

      if (rawItems.length === 0) {
        virtualBoards.push({
          categoryName: tab.name,
          pageNumber: 1,
          totalPages: 1,
          visualColumns: visualColumns,
          rowsPerColumn: rowsPerColumn,
          items: []
        });
        return;
      }

      const totalPages = Math.ceil(rawItems.length / itemsPerPage);

      for (let p = 0; p < totalPages; p++) {
        const pageItems = rawItems.slice(p * itemsPerPage, (p + 1) * itemsPerPage);
        virtualBoards.push({
          categoryName: tab.name,
          pageNumber: p + 1,
          totalPages: totalPages,
          visualColumns: visualColumns,
          rowsPerColumn: rowsPerColumn,
          items: pageItems
        });
      }
    });

    // Append Dedicated Sponsors Board if enabled in config
    if (config.sponsors && config.sponsors.enabled && config.sponsors.showDedicatedBoard) {
      const sponsorItems = (sheetsMap && sheetsMap['Sponsors'] && sheetsMap['Sponsors'].items && sheetsMap['Sponsors'].items.length > 0)
        ? sheetsMap['Sponsors'].items.map(row => ({
            name: row[0] || '',
            logo: row[1] || ''
          }))
        : (config.sponsors.list || []);

      virtualBoards.push({
        categoryName: config.sponsors.dedicatedBoardTitle || 'OUR PROUD SPONSORS',
        pageNumber: 1,
        totalPages: 1,
        visualColumns: 1,
        rowsPerColumn: 1,
        isSponsorsBoard: true,
        items: sponsorItems
      });
    }

    return virtualBoards;
  }

  /**
   * Render an individual row of data ensuring all columns stay together.
   */
  function renderRow(row) {
    if (!row || row.length === 0) return '';
    const colCount = row.length;

    if (colCount === 1) {
      return `
        <div class="board-row cols-1">
          <span class="cell cell-single">${escapeHtml(row[0])}</span>
        </div>`;
    }

    if (colCount === 2) {
      return `
        <div class="board-row cols-2">
          <span class="cell cell-left">${escapeHtml(row[0])}</span>
          <span class="cell cell-right">${escapeHtml(row[1])}</span>
        </div>`;
    }

    if (colCount === 3) {
      return `
        <div class="board-row cols-3">
          <span class="cell cell-c1">${escapeHtml(row[0])}</span>
          <span class="cell cell-c2">${escapeHtml(row[1])}</span>
          <span class="cell cell-c3">${escapeHtml(row[2])}</span>
        </div>`;
    }

    // 4 or more columns: render all cells horizontally together
    const cellsHtml = row
      .map((c, i) => `<span class="cell cell-c${i + 1}">${escapeHtml(c)}</span>`)
      .join('');
    return `<div class="board-row cols-multi">${cellsHtml}</div>`;
  }

  /**
   * Render an individual sponsor card plaque on the dedicated board.
   */
  function renderSponsorCardHtml(sponsor) {
    const name = escapeHtml(sponsor.name || '');
    const logoUrl = sponsor.logo ? escapeHtml(sponsor.logo) : '';

    const contentHtml = logoUrl
      ? `<div class="plaque-logo-container"><img src="${logoUrl}" alt="${name}" class="plaque-logo-img"></div>
         <h3 class="plaque-sponsor-name" style="font-size: clamp(14px, 1.8vh, 24px); margin-top: 8px;">${name}</h3>`
      : `<h3 class="plaque-sponsor-name">${name}</h3>`;

    return `
      <div class="sponsor-plaque-card">
        <span class="plaque-rivet rivet-tl" aria-hidden="true"></span>
        <span class="plaque-rivet rivet-tr" aria-hidden="true"></span>
        <span class="plaque-rivet rivet-bl" aria-hidden="true"></span>
        <span class="plaque-rivet rivet-br" aria-hidden="true"></span>
        ${contentHtml}
      </div>
    `;
  }

  /**
   * Render dedicated full-screen Sponsors Showcase Board.
   */
  function renderSponsorsBoardHtml(sponsors) {
    if (!sponsors || sponsors.length === 0) {
      return '<div class="sponsors-stage-container"><p style="text-align:center; color: var(--gold-highlight);">Proudly Supported by our Community Sponsors</p></div>';
    }

    return `
      <div class="sponsors-stage-container">
        <div class="sponsors-grid">
          ${sponsors.map(renderSponsorCardHtml).join('')}
        </div>
      </div>
    `;
  }


  /**
   * Render virtual board content. Balances items evenly across the columns:
   * e.g. 19 items across 2 cols -> 10 + 9
   *      26 items across 2 cols -> 13 + 13
   *      40 items across 2 cols -> 20 + 20
   *      56 items across 3 cols -> 19 + 19 + 18
   */
  function renderBoardHtml(board) {
    if (board.isSponsorsBoard) {
      return renderSponsorsBoardHtml(board.items);
    }


    const colCount = board.visualColumns;
    const rowsPerCol = board.rowsPerColumn;
    const items = board.items;

    // Distribute items evenly across the visual columns up to column capacity
    const columnsData = [];
    let remainingItems = items.length;
    let itemIdx = 0;
    for (let c = 0; c < colCount; c++) {
      const remainingCols = colCount - c;
      const countForThisCol = Math.min(rowsPerCol, Math.ceil(remainingItems / remainingCols));
      columnsData.push(items.slice(itemIdx, itemIdx + countForThisCol));
      itemIdx += countForThisCol;
      remainingItems -= countForThisCol;
    }

    let columnsHtml = '';
    columnsData.forEach((colItems, index) => {
      const rowsHtml = colItems.length > 0
        ? colItems.map(renderRow).join('')
        : '<div class="empty-column-placeholder">&nbsp;</div>';

      columnsHtml += `
        <div class="board-visual-column visual-col-${index + 1}">
          ${rowsHtml}
        </div>`;

      // Insert vertical gold pin-stripe divider between visual columns
      if (index < colCount - 1) {
        columnsHtml += `<div class="pinstripe-divider" aria-hidden="true"></div>`;
      }
    });

    return `
      <div class="board-stage-inner cols-${colCount}">
        <div class="board-columns-grid cols-${colCount}">
          ${columnsHtml}
        </div>
      </div>
    `;
  }

  window.BoardRenderer = {
    buildVirtualBoards,
    renderBoardHtml,
    escapeHtml
  };
})(window);


