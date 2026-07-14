/**
 * Simple Canvas Line Chart
 */
const PriceChart = {
  draw(canvas, data, options = {}) {
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.parentElement.clientWidth || 600;
    const height = canvas.parentElement.clientHeight || 300;
    
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const pad = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    // Get min/max
    const prices = data.map(d => options.valueKey ? d[options.valueKey] : d.price || d.sell_price_min).filter(p => p > 0);
    if (prices.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = '14px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', width/2, height/2);
      return;
    }

    const max = Math.max(...prices);
    const min = Math.min(...prices);
    const range = max - min;
    const minScaled = Math.max(0, min - range * 0.1);
    const maxScaled = max + range * 0.1;

    // Colors
    const colorLine = options.color || '#D4AF37'; // Gold

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = '#2D3748';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH;
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
    }
    ctx.stroke();

    // Draw Line
    ctx.beginPath();
    ctx.strokeStyle = colorLine;
    ctx.lineWidth = 2;

    const validData = data.filter(d => (options.valueKey ? d[options.valueKey] : (d.price || d.sell_price_min)) > 0);

    validData.forEach((point, i) => {
      const val = options.valueKey ? point[options.valueKey] : (point.price || point.sell_price_min);
      const x = pad.left + (i / (validData.length - 1 || 1)) * chartW;
      const y = pad.top + chartH - ((val - minScaled) / (maxScaled - minScaled)) * chartH;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Y Axis Labels
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH;
      const val = minScaled + (i / 4) * (maxScaled - minScaled);
      ctx.fillText(Math.round(val).toLocaleString(), pad.left - 10, y);
    }
  }
};

window.PriceChart = PriceChart;
