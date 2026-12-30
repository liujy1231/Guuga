// Table handle click/drag-reorder & atomic image block resize/drag-reorder pointer gestures.
import {
  syncTableHandles, hideTableTooltip, showTableDropLine,
  hideTableDropLine, clearTableSelectionHighlights,
} from './tables.js';
import { syncImageBlockLayout } from './images.js';

export function bindEditorPointerGestures(nb, ctx) {
  const {
    allSel,
    persist,
    pushHistory,
    focusTableCell,
    ensureTrailingEditableLine,
    recordCaretLine,
    copyTableBlockToClipboard,
    selectWholeTableBlock,
    cutWholeTableBlock,
    moveAtomicBlockVertically,
    clearAtomicSelections,
    closeRichContextMenu,
    openTableHandleMenu,
    moveTableColTo,
    moveTableRowTo,
  } = ctx;

  nb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    allSel.clear();

    // 0a. Whole-Table Corner Grip Handle (Click -> Select Whole Table / 2nd Click -> Quick Menu; Drag > 5px -> Vertical Block Reorder)
    const tblBlockHandle = e.target.closest ? e.target.closest('.wn-tbl-block-handle') : null;
    if (tblBlockHandle) {
      e.preventDefault();
      e.stopPropagation();
      hideTableTooltip();
      const tblBlock = tblBlockHandle.closest('.wn-table-block');
      const tableEl = tblBlock?.querySelector('table.wn-tbl');
      if (!tblBlock || !tableEl) return;

      const wasSelected = tblBlock.classList.contains('is-selected');
      const ctxPayload = {
        nb,
        persist,
        pushHistory,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
        selectWholeTableBlock,
        cutWholeTableBlock,
        moveAtomicBlockVertically,
      };
      const pid = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let dropTarget = null;
      let dropPos = 'after';

      const clearTblBlockDropIndicators = () => {
        nb.querySelectorAll('.wn-drop-before, .wn-drop-after').forEach((el) => {
          el.classList.remove('wn-drop-before', 'wn-drop-after');
        });
      };

      const onMove = (me) => {
        if (me.pointerId !== pid) return;
        if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
        if (!dragging) {
          if (Math.hypot(me.clientX - startX, me.clientY - startY) < 5) return;
          dragging = true;
          closeRichContextMenu();
          selectWholeTableBlock(tblBlock);
          tblBlockHandle.classList.add('is-dragging');
          tblBlock.classList.add('is-dragging');
        }
        clearTblBlockDropIndicators();
        dropTarget = null;
        const lines = Array.from(nb.children).filter(c => c !== tblBlock);
        for (const ln of lines) {
          const r = ln.getBoundingClientRect();
          if (me.clientY <= r.bottom) {
            dropTarget = ln;
            dropPos = (me.clientY < r.top + r.height / 2) ? 'before' : 'after';
            ln.classList.add(dropPos === 'before' ? 'wn-drop-before' : 'wn-drop-after');
            break;
          }
        }
        if (!dropTarget && lines.length > 0) {
          dropTarget = lines[lines.length - 1];
          dropPos = 'after';
          dropTarget.classList.add('wn-drop-after');
        }
      };

      const onEnd = () => {
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onEnd, true);
        window.removeEventListener('pointercancel', onEnd, true);
        clearTblBlockDropIndicators();
        tblBlock.classList.remove('is-dragging');
        clearTableSelectionHighlights();
        if (dragging) {
          if (dropTarget && dropTarget.parentNode === nb && dropTarget !== tblBlock) {
            pushHistory(true);
            if (dropPos === 'before') dropTarget.before(tblBlock);
            else dropTarget.after(tblBlock);
            ensureTrailingEditableLine();
            selectWholeTableBlock(tblBlock);
            requestAnimationFrame(() => syncTableHandles(tblBlock));
            persist(true);
          } else {
            selectWholeTableBlock(tblBlock);
          }
        } else {
          selectWholeTableBlock(tblBlock);
          if (wasSelected) {
            const firstCell = tableEl.querySelector('th, td');
            if (firstCell) openTableHandleMenu('table', tblBlockHandle, firstCell, ctxPayload);
          }
        }
      };

      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onEnd, true);
      window.addEventListener('pointercancel', onEnd, true);
      return;
    }

    // 0. Table Column / Row Grip Handle (Click -> Quick Menu; Drag > 5px -> Reorder)
    const tblColHandle = e.target.closest ? e.target.closest('.wn-tbl-col-handle') : null;
    const tblRowHandle = e.target.closest ? e.target.closest('.wn-tbl-row-handle') : null;
    if (tblColHandle || tblRowHandle) {
      e.preventDefault();
      e.stopPropagation();
      hideTableTooltip();
      const tblBlock = (tblColHandle || tblRowHandle).closest('.wn-table-block');
      const tableEl = tblBlock?.querySelector('table.wn-tbl');
      if (!tblBlock || !tableEl) return;

      const ctxPayload = {
        nb,
        persist,
        pushHistory,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
      };
      const pid = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;

      if (tblColHandle) {
        const srcCol = Number(tblColHandle.dataset.colIdx);
        const colCount = tableEl.querySelectorAll('thead tr th').length;
        let targetCol = srcCol;

        const onMove = (me) => {
          if (me.pointerId !== pid) return;
          if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
          if (!dragging) {
            if (Math.abs(me.clientX - startX) < 5) return;
            dragging = true;
            closeRichContextMenu();
            tblColHandle.classList.add('is-dragging');
            tableEl.querySelectorAll('tr').forEach((tr) => tr.children[srcCol]?.classList.add('wn-col-dragging'));
          }
          const ths = Array.from(tableEl.querySelectorAll('thead tr th'));
          const tblRect = tableEl.getBoundingClientRect();
          let ins = colCount - 1;
          let dropX = tblRect.right;
          for (let i = 0; i < ths.length; i++) {
            const r = ths[i].getBoundingClientRect();
            const mid = r.left + r.width / 2;
            if (me.clientX < mid) {
              ins = i > srcCol ? i - 1 : i;
              dropX = r.left;
              break;
            }
            if (i === ths.length - 1) {
              ins = colCount - 1;
              dropX = r.right;
            }
          }
          targetCol = Math.max(0, Math.min(colCount - 1, ins));
          showTableDropLine('vertical', dropX, tblRect.top, tblRect.height);
        };

        const onEnd = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onEnd, true);
          window.removeEventListener('pointercancel', onEnd, true);
          hideTableDropLine();
          clearTableSelectionHighlights();
          if (dragging) {
            if (targetCol !== srcCol) moveTableColTo(tblBlock, srcCol, targetCol, ctxPayload);
          } else {
            const thCell = tableEl.querySelectorAll('thead tr th')[srcCol];
            if (thCell) openTableHandleMenu('col', tblColHandle, thCell, ctxPayload);
          }
        };

        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onEnd, true);
        window.addEventListener('pointercancel', onEnd, true);
        return;
      }

      if (tblRowHandle) {
        const rowType = tblRowHandle.dataset.rowType;
        const srcRow = Number(tblRowHandle.dataset.rowIdx);
        const bodyRows = Array.from(tableEl.querySelectorAll('tbody tr'));
        let targetRow = srcRow;

        const onMove = (me) => {
          if (me.pointerId !== pid || rowType !== 'body' || bodyRows.length < 2) return;
          if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
          if (!dragging) {
            if (Math.abs(me.clientY - startY) < 5) return;
            dragging = true;
            closeRichContextMenu();
            tblRowHandle.classList.add('is-dragging');
            bodyRows[srcRow]?.classList.add('wn-row-dragging');
          }
          const tbodyRect = tableEl.querySelector('tbody')?.getBoundingClientRect() || tableEl.getBoundingClientRect();
          let ins = bodyRows.length - 1;
          let dropY = tbodyRect.bottom;
          for (let i = 0; i < bodyRows.length; i++) {
            const r = bodyRows[i].getBoundingClientRect();
            const mid = r.top + r.height / 2;
            if (me.clientY < mid) {
              ins = i > srcRow ? i - 1 : i;
              dropY = r.top;
              break;
            }
            if (i === bodyRows.length - 1) {
              ins = bodyRows.length - 1;
              dropY = r.bottom;
            }
          }
          targetRow = Math.max(0, Math.min(bodyRows.length - 1, ins));
          showTableDropLine('horizontal', tbodyRect.left, dropY, tbodyRect.width);
        };

        const onEnd = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onEnd, true);
          window.removeEventListener('pointercancel', onEnd, true);
          hideTableDropLine();
          clearTableSelectionHighlights();
          if (dragging && rowType === 'body') {
            if (targetRow !== srcRow) moveTableRowTo(tblBlock, srcRow, targetRow, ctxPayload);
          } else {
            const rowTr = rowType === 'head' ? tableEl.querySelector('thead tr') : bodyRows[srcRow];
            const firstCell = rowTr?.querySelector('th, td');
            if (firstCell) openTableHandleMenu('row', tblRowHandle, firstCell, ctxPayload);
          }
        };

        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onEnd, true);
        window.addEventListener('pointercancel', onEnd, true);
        return;
      }
    }

    // 1. Resize handle
    const handle = e.target.closest ? e.target.closest('.wn-img-resize') : null;
    if (handle) {
      e.preventDefault();
      e.stopPropagation();
      const imgItem = handle.closest('.wn-img-item') || handle.closest('.wn-img-block');
      const frame = imgItem?.querySelector('.wn-img-frame');
      if (!imgItem || !frame) return;

      clearAtomicSelections();
      imgItem.classList.add('is-selected');

      const startX = e.clientX;
      const startW = frame.getBoundingClientRect().width;
      const maxW = Math.max(120, nb.clientWidth - 16);
      const pid = e.pointerId;
      let active = true;
      try { handle.setPointerCapture(pid); } catch (_) {}

      const onMove = (me) => {
        if (!active || me.pointerId !== pid) return;
        if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
        const nw = Math.max(60, Math.min(maxW, Math.round(startW + (me.clientX - startX))));
        frame.style.width = `${nw}px`;
        imgItem.setAttribute('data-width', String(nw));
        if (imgItem.classList.contains('wn-img-item')) imgItem.style.flex = '0 0 auto';
      };
      const onEnd = () => {
        if (!active) return;
        active = false;
        try { if (handle.hasPointerCapture?.(pid)) handle.releasePointerCapture(pid); } catch (_) {}
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onEnd, true);
        window.removeEventListener('pointercancel', onEnd, true);
        persist(true);
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onEnd, true);
      window.addEventListener('pointercancel', onEnd, true);
      return;
    }

    // 2. Drag image frame to reorder vertically OR dock side-by-side (carries paired timestamp!)
    if (e.target.closest && e.target.closest('.wn-img-btn')) return;
    const frame = e.target.closest ? e.target.closest('.wn-img-frame') : null;
    if (!frame) return;
    const imgItem = frame.closest('.wn-img-item') || frame.closest('.wn-img-block');
    const srcBlock = frame.closest('.wn-img-block');
    if (!imgItem || !srcBlock) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const pid = e.pointerId;
    let dragging = false;
    let dropTarget = null;
    let dropTargetItem = null;
    let dropPos = 'after';

    const clearDropIndicators = () => {
      nb.querySelectorAll('.wn-drop-before, .wn-drop-after, .wn-drop-left, .wn-drop-right').forEach(el => {
        el.classList.remove('wn-drop-before', 'wn-drop-after', 'wn-drop-left', 'wn-drop-right');
      });
    };

    const onMove = (me) => {
      if (me.pointerId !== pid) return;
      if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
      if (!dragging) {
        if (Math.hypot(me.clientX - startX, me.clientY - startY) < 6) return;
        dragging = true;
        imgItem.classList.add('is-dragging');
      }
      clearDropIndicators();
      dropTarget = null;
      dropTargetItem = null;

      // Check horizontal side-by-side dock onto another image item
      const allItems = Array.from(nb.querySelectorAll('.wn-img-item')).filter(it => it !== imgItem);
      for (const candidate of allItems) {
        const candFrame = candidate.querySelector('.wn-img-frame') || candidate;
        const r = candFrame.getBoundingClientRect();
        if (me.clientY >= r.top + r.height * 0.14 && me.clientY <= r.bottom - r.height * 0.14 &&
            me.clientX >= r.left - 18 && me.clientX <= r.right + 18) {
          dropTargetItem = candidate;
          dropPos = (me.clientX < r.left + r.width / 2) ? 'left' : 'right';
          candidate.classList.add(dropPos === 'left' ? 'wn-drop-left' : 'wn-drop-right');
          return;
        }
      }

      // Otherwise vertical line reorder
      const srcSiblingsCount = srcBlock.querySelectorAll(':scope > .wn-img-item').length;
      const lines = Array.from(nb.children).filter(c => !(c === srcBlock && srcSiblingsCount <= 1));
      for (const ln of lines) {
        const r = ln.getBoundingClientRect();
        if (me.clientY <= r.bottom) {
          dropTarget = ln;
          dropPos = (me.clientY < r.top + r.height / 2) ? 'before' : 'after';
          ln.classList.add(dropPos === 'before' ? 'wn-drop-before' : 'wn-drop-after');
          break;
        }
      }
      if (!dropTarget && lines.length > 0) {
        dropTarget = lines[lines.length - 1];
        dropPos = 'after';
        dropTarget.classList.add('wn-drop-after');
      }
    };

    const onEnd = () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onEnd, true);
      window.removeEventListener('pointercancel', onEnd, true);
      clearDropIndicators();
      if (dragging) {
        imgItem.classList.remove('is-dragging');
        if (dropTargetItem && dropTargetItem.isConnected) {
          const destBlock = dropTargetItem.closest('.wn-img-block');
          if (destBlock) {
            pushHistory(true);
            if (dropPos === 'left') dropTargetItem.before(imgItem);
            else dropTargetItem.after(imgItem);
            // Relax oversized fixed widths so side-by-side images fit cleanly together
            const halfMax = Math.max(120, Math.floor((nb.clientWidth - 24) * 0.55));
            destBlock.querySelectorAll(':scope > .wn-img-item').forEach((it) => {
              const wAttr = Number(it.getAttribute('data-width') || 0);
              if (wAttr > halfMax) {
                it.removeAttribute('data-width');
                it.style.flex = '';
                const fr = it.querySelector('.wn-img-frame');
                if (fr) fr.style.width = '';
              }
            });
            syncImageBlockLayout(destBlock);
            if (srcBlock !== destBlock) syncImageBlockLayout(srcBlock);
            ensureTrailingEditableLine();
            persist(true);
          }
        } else if (dropTarget && dropTarget.parentNode === nb) {
          pushHistory(true);
          const remaining = srcBlock.querySelectorAll(':scope > .wn-img-item').length;
          let movingEl = srcBlock;
          if (remaining > 1 && imgItem.classList.contains('wn-img-item')) {
            const newRow = document.createElement('div');
            newRow.className = 'wn-line wn-img-block';
            newRow.setAttribute('data-block', 'image');
            newRow.setAttribute('contenteditable', 'false');
            newRow.setAttribute('tabindex', '-1');
            newRow.appendChild(imgItem);
            syncImageBlockLayout(newRow);
            syncImageBlockLayout(srcBlock);
            movingEl = newRow;
          }
          if (movingEl !== dropTarget) {
            if (dropPos === 'before') dropTarget.before(movingEl);
            else dropTarget.after(movingEl);
          }
          ensureTrailingEditableLine();
          persist(true);
        }
      }
    };

    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  });
}
