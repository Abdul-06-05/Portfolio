// Interactive hiring and inventory examples using sample data.

(() => {
  const $ = (id) => document.getElementById(id),
    roles = $('roleSample'),
    bill = $('billSample');
  const jobs = [
    ['Python Developer', 'Chennai', 'Py'],
    ['Frontend Developer', 'Remote', 'JS'],
    ['Django Developer', 'Coimbatore', 'Dj'],
  ];
  const phases = ['Applied', 'Reviewing', 'Interview', 'Offer'],
    next = ['Start review', 'Invite to interview', 'Make offer'];
  let state = [-1, -1, -1];
  function updateJobs(msg = '') {
    $('roleList').innerHTML = jobs
      .map(
        ([title, city, icon], i) =>
          '<div class="labrow"><span class="symbol">' +
          icon +
          '</span><div><b>' +
          title +
          '</b><small>' +
          city +
          ' · Full-time</small></div><button class="action" data-apply="' +
          i +
          '" aria-label="' +
          (state[i] < 0 ? 'Apply for ' : phases[state[i]] + ' — ') +
          title +
          '" ' +
          (state[i] >= 0 ? 'disabled' : '') +
          '>' +
          (state[i] < 0 ? 'Apply' : phases[state[i]]) +
          '</button></div>',
      )
      .join('');
    $('rolePanel').innerHTML =
      state
        .map((n, i) =>
          n < 0
            ? ''
            : '<div class="labitem"><b>' +
              jobs[i][0] +
              '</b><span class="stamp">' +
              phases[n] +
              '</span></div><div class="track" aria-hidden="true">' +
              phases.map((_, j) => '<i class="' + (j <= n ? 'on' : '') + '"></i>').join('') +
              '</div><div class="labactions">' +
              (n === 3
                ? '<div class="complete">✓ Offer made</div>'
                : '<button data-advance="' + i + '" class="action">' + next[n] + '</button>') +
              (n > 0 ? '<button data-back="' + i + '">Undo</button>' : '') +
              '</div>',
        )
        .join('') ||
      '<div class="empty">Choose a position to apply. The recruiter controls will appear here.</div>';
    roles.querySelector('.notice').textContent = msg;
  }
  const goods = [
    ['Wireless mouse', 500, 5, 'WM'],
    ['USB-C cable', 250, 3, 'UC'],
    ['Keyboard', 900, 4, 'KB'],
  ];
  const money = (v) => '₹' + v.toLocaleString('en-IN');
  let stock, cart, sales;
  function resetBill() {
    stock = goods.map((g) => g[2]);
    cart = goods.map(() => 0);
    sales = [];
    renderBill();
  }
  function renderBill(msg = '') {
    const receipt = sales.at(-1),
      show = receipt && !cart.some(Boolean),
      lines = show ? receipt : cart,
      total = lines.reduce((v, n, i) => v + n * goods[i][1], 0);
    $('billList').innerHTML = goods
      .map(
        ([title, price, _, icon], i) =>
          '<div class="labrow"><span class="symbol">' +
          icon +
          '</span><div><b>' +
          title +
          '</b><small class="' +
          (stock[i] <= 2 ? 'low' : '') +
          '">' +
          money(price) +
          ' · ' +
          (stock[i] === 0 ? 'Sold out' : stock[i] + ' in stock' + (stock[i] <= 2 ? ' · Low' : '')) +
          '</small></div><div class="mini"><button aria-label="Remove ' +
          title +
          '" data-minus="' +
          i +
          '" ' +
          (!cart[i] ? 'disabled' : '') +
          '>−</button>' +
          cart[i] +
          '<button aria-label="Add ' +
          title +
          '" data-plus="' +
          i +
          '" ' +
          (cart[i] >= stock[i] ? 'disabled' : '') +
          '>+</button></div></div>',
      )
      .join('');
    bill.querySelector('.side h4').textContent = show
      ? 'Receipt #' + String(sales.length).padStart(3, '0')
      : 'Current sale';
    $('billPanel').innerHTML =
      (show ? '<div class="complete">✓ Sale recorded</div>' : '') +
      (lines
        .map((n, i) =>
          n
            ? '<div class="amount"><div>' +
              goods[i][0] +
              '<small>' +
              n +
              ' × ' +
              money(goods[i][1]) +
              '</small></div><b>' +
              money(n * goods[i][1]) +
              '</b></div>'
            : '',
        )
        .join('') || '<div class="empty">Use + to add products to this sale.</div>') +
      '<div class="amount total">Total<b>' +
      money(total) +
      '</b></div>' +
      (show
        ? '<button class="wide action" data-save>Save receipt ↓</button>'
        : '<button class="wide action" data-sell ' +
          (!total ? 'disabled' : '') +
          '>Complete sale</button>') +
      (sales.length ? '<button class="wide" data-void>Undo last sale</button>' : '');
    bill.querySelector('.notice').textContent = msg;
  }
  function saveReceipt() {
    const lines = sales.at(-1),
      out = ['StockBill | Sample receipt #' + sales.length, 'Demo only', ''];
    let sum = 0;
    lines.forEach((n, i) => {
      if (!n) return;
      let [name, p] = goods[i];
      sum += n * p;
      out.push(name + '   ' + n + ' x ' + money(p) + ' = ' + money(n * p));
    });
    out.push('', 'Total   ' + money(sum));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([out.join('\r\n')], { type: 'text/plain;charset=utf-8' }),
    );
    link.download = 'StockBill-sample-' + sales.length + '.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  function focusNext(el) {
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  roles.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('restart')) {
      state.fill(-1);
      updateJobs();
      return;
    }
    const i = Number(b.dataset.apply ?? b.dataset.advance ?? b.dataset.back);
    if (!Number.isInteger(i)) return;
    state[i] += b.hasAttribute('data-back') ? -1 : 1;
    updateJobs(jobs[i][0] + ' · ' + phases[state[i]]);
    focusNext(
      roles.querySelector('[data-advance="' + i + '"]') ||
        roles.querySelector('[data-back="' + i + '"]'),
    );
  });
  bill.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('restart')) return resetBill();
    if (b.hasAttribute('data-save')) return saveReceipt();
    if (b.hasAttribute('data-sell')) {
      stock = stock.map((q, i) => q - cart[i]);
      sales.push(cart.slice());
      cart.fill(0);
      renderBill('Stock updated. Add items to start another sale.');
      focusNext(bill.querySelector('[data-save]'));
      return;
    }
    if (b.hasAttribute('data-void')) {
      const old = sales.pop();
      stock = stock.map((q, i) => q + old[i]);
      renderBill('Sale undone. Stock restored.');
      focusNext(bill.querySelector('[data-plus]:enabled'));
      return;
    }
    const i = Number(b.dataset.plus ?? b.dataset.minus);
    if (!Number.isInteger(i)) return;
    const plus = b.hasAttribute('data-plus');
    cart[i] += plus ? 1 : -1;
    renderBill();
    focusNext(
      bill.querySelector('[data-' + (plus ? 'plus' : 'minus') + '="' + i + '"]:enabled') ||
        bill.querySelector('[data-' + (plus ? 'minus' : 'plus') + '="' + i + '"]'),
    );
  });
  updateJobs();
  resetBill();
})();
