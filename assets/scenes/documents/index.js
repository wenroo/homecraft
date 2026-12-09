import './styles.css';

const endpoint = new URL('./construction-files.php', document.baseURI);
let authorization = Promise.resolve();

function changeAuthorization(body) {
  // 先完成上一条登录或锁定请求，再发送下一条，避免快速切换菜单时顺序错乱。
  const result = authorization.then(() => fetch(endpoint, { method: 'POST', body, keepalive: true }));
  authorization = result.catch(() => {});
  return result;
}

function fileUrl(file) {
  if (typeof file !== 'string' || !/^[\w-][\w.-]*$/.test(file)) return null;
  const url = new URL(endpoint);
  url.searchParams.set('file', file);
  return url.href;
}

function documentLink(file, label, download = false) {
  const url = fileUrl(file);
  if (!url) return null;
  const link = document.createElement('a');
  link.className = 'button download-link';
  link.href = url;
  link.textContent = label;
  if (download) link.download = file;
  else {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  return link;
}

export function mount({ viewport }) {
  const section = document.createElement('section');
  section.className = 'document-access';
  const request = new AbortController();
  const { signal } = request;
  let attemptedUnlock = false;
  viewport.append(section);

  function message(text) {
    const status = document.createElement('p');
    status.className = 'document-empty';
    status.setAttribute('role', 'status');
    status.textContent = text;
    section.replaceChildren(status);
  }

  function prompt() {
    section.innerHTML = `
      <form class="document-unlock">
        <label for="document-pin">施工资料口令</label>
        <input id="document-pin" name="pin" type="password" inputmode="numeric" autocomplete="off" required>
        <button type="submit" class="button">查看资料</button>
        <p role="status"></p>
      </form>`;
    const form = section.querySelector('form');
    const input = form.elements.pin;
    const submit = form.querySelector('button');
    const feedback = form.querySelector('[role="status"]');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      submit.disabled = true;
      feedback.textContent = '';
      attemptedUnlock = true;
      try {
        const response = await changeAuthorization(new URLSearchParams({ pin: input.value }));
        if (signal.aborted) return;
        if (response.status === 204) await showDocuments();
        else if (response.status === 401) {
          feedback.textContent = '口令不正确，请重试。';
          input.select();
        } else feedback.textContent = '施工资料暂时无法打开。';
      } catch {
        if (!signal.aborted) feedback.textContent = '施工资料暂时无法打开，请重试。';
      } finally {
        submit.disabled = false;
      }
    });
  }

  async function showDocuments() {
    try {
      const response = await fetch(endpoint, { signal });
      if (response.status === 401) return prompt();
      if (response.status === 404) return message('还没有施工资料。');
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
        return message('施工资料服务尚未就绪。');
      }
      const documents = await response.json();
      if (!Array.isArray(documents)) return message('施工资料清单暂时无法读取。');
      const list = document.createElement('ul');
      list.className = 'document-list';
      for (const item of documents) {
        const action = documentLink(item?.file, item?.kind === 'excel' ? '查看工作表' : '打开 PDF');
        if (!action) continue;
        const row = document.createElement('li');
        const name = document.createElement('strong');
        name.textContent = item.title;
        const description = document.createElement('p');
        description.textContent = item.detail;
        row.append(name, description, action);
        const original = documentLink(item.original, '下载 Excel 原件', true);
        if (original) row.append(original);
        list.append(row);
      }
      if (list.childElementCount) section.replaceChildren(list);
      else message('还没有施工资料。');
    } catch {
      if (!signal.aborted) message('施工资料暂时无法打开，请重试。');
    }
  }

  prompt();
  return {
    dispose() {
      request.abort();
      section.remove();
      if (attemptedUnlock) {
        void changeAuthorization(new URLSearchParams({ lock: '1' })).catch(() => {});
      }
    },
  };
}
