import './styles.css';

const folder = new URL('./documents/', document.baseURI);

async function readDocumentIndex() {
  const missing = '还没有施工资料。请把资料包中的 documents 文件夹放在 index.html 旁边。';
  const unavailable = '施工资料清单暂时无法读取，请刷新页面重试。';
  try {
    const response = await fetch(new URL('index.json', folder), {
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404 || response.ok && response.headers.get('content-type')?.includes('text/html')) {
      return { documents: [], status: missing };
    }
    if (!response.ok) return { documents: [], status: unavailable };
    const documents = await response.json();
    if (!Array.isArray(documents)) return { documents: [], status: unavailable };
    return { documents, status: missing };
  } catch {
    return { documents: [], status: unavailable };
  }
}

export async function loadDocuments() {
  const { documents, status } = await readDocumentIndex();
  return {
    mount({ viewport }) {
      const list = document.createElement('ul');
      list.className = 'document-list';
      for (const item of documents) {
        const url = new URL(item.file, folder);
        if (url.origin !== folder.origin || !url.pathname.startsWith(folder.pathname)) continue;
        const row = document.createElement('li');
        const name = document.createElement('strong');
        name.textContent = item.title;
        const description = document.createElement('p');
        description.textContent = item.detail;
        const action = document.createElement('a');
        action.className = 'button download-link';
        action.href = url.href;
        action.target = '_blank';
        action.rel = 'noopener';
        action.textContent = item.kind === 'excel' ? '查看工作表' : '打开 PDF';
        row.append(name, description, action);
        if (item.original) {
          const original = new URL(item.original, folder);
          if (original.origin === folder.origin && original.pathname.startsWith(folder.pathname)) {
            const link = document.createElement('a');
            link.className = 'button download-link';
            link.href = original.href;
            link.textContent = '下载 Excel 原件';
            link.download = '';
            row.append(link);
          }
        }
        list.append(row);
      }
      if (list.childElementCount) viewport.append(list);
      else {
        const placeholder = document.createElement('p');
        placeholder.className = 'document-empty';
        placeholder.textContent = status;
        viewport.append(placeholder);
      }
      return { dispose() { viewport.replaceChildren(); } };
    },
  };
}
