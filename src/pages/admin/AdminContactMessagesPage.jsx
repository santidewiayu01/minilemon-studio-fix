import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FaEnvelope, FaEye, FaTrash, FaTimes } from "react-icons/fa";
import { useAdminAuth } from "../../context/useAdminAuth";
import {
  AdminApiError,
  deleteAdminContactMessage,
  getAdminContactMessage,
  getAdminContactMessages,
  getAdminErrorMessage,
} from "../../services/adminApi";
import "./Admin.css";

const PER_PAGE = 15;

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Tanggal tidak tersedia"
    : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
};

const AdminContactMessagesPage = () => {
  const { refreshSession } = useAdminAuth();
  const { refreshUnreadCount } = useOutletContext();
  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setLoadError(null);

    getAdminContactMessages(
      { page, per_page: PER_PAGE },
      controller.signal
    )
      .then((response) => {
        if (!active) return;
        setMessages(response.data);
        setMeta(response.meta);
      })
      .catch((error) => {
        if (error instanceof AdminApiError && error.status === 401) {
          void refreshSession();
          return;
        }
        if (active && !controller.signal.aborted) setLoadError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [page, refreshKey, refreshSession]);

  const handleOpenMessage = async (id) => {
    setSelectedId(id);
    setSelectedMessage(null);
    setDetailError(null);
    setActionError(null);
    setSuccessMessage("");
    setDetailLoading(true);

    try {
      const message = await getAdminContactMessage(id);
      setSelectedMessage(message);
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, status: message.status } : item
        )
      );
      await refreshUnreadCount();
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        void refreshSession();
      } else {
        setDetailError(error);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedMessage) return;
    if (!window.confirm(`Hapus pesan dari ${selectedMessage.name}?`)) return;

    setDeleting(true);
    setActionError(null);
    try {
      await deleteAdminContactMessage(selectedMessage.id);
      setMessages((current) =>
        current.filter((message) => message.id !== selectedMessage.id)
      );
      setMeta((current) =>
        current ? { ...current, total: Math.max(0, current.total - 1) } : current
      );
      setSelectedId(null);
      setSelectedMessage(null);
      setSuccessMessage("Pesan berhasil dihapus.");
      await refreshUnreadCount();
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        void refreshSession();
      } else {
        setActionError(getAdminErrorMessage(error));
      }
    } finally {
      setDeleting(false);
    }
  };

  const closeDetails = () => {
    setSelectedId(null);
    setSelectedMessage(null);
    setDetailError(null);
  };

  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;

  return (
    <section className="admin-ads">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Kotak Masuk</p>
          <h1>Pesan Kontak</h1>
          <p>
            {meta ? `${meta.total} pesan diterima` : "Daftar pesan dari pengunjung."}
          </p>
        </div>
        <button
          type="button"
          className="admin-button admin-button--secondary"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          Muat ulang
        </button>
      </div>

      {actionError && (
        <p className="admin-alert admin-alert--error" role="alert">
          {actionError}
        </p>
      )}
      {successMessage && (
        <p className="admin-alert admin-alert--success" role="status">
          {successMessage}
        </p>
      )}

      {loading && messages.length === 0 && (
        <div className="admin-empty" role="status">
          Memuat pesan kontak...
        </div>
      )}

      {loadError && (
        <div className="admin-alert admin-alert--error" role="alert">
          <span>{getAdminErrorMessage(loadError)}</span>
          <button
            type="button"
            className="admin-button admin-button--quiet"
            onClick={() => setRefreshKey((current) => current + 1)}
          >
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !loadError && messages.length === 0 && (
        <div className="admin-empty">
          <FaEnvelope aria-hidden="true" />
          <h2>Belum ada pesan</h2>
          <p>Pesan yang dikirim dari formulir kontak akan tampil di sini.</p>
        </div>
      )}

      {messages.length > 0 && (
        <div className={`admin-message-list${loading ? " is-refreshing" : ""}`}>
          {messages.map((message) => (
            <article className="admin-message-card" key={message.id}>
              <div className="admin-message-card__content">
                <div className="admin-message-card__heading">
                  <div>
                    <span
                      className={`admin-message-status admin-message-status--${message.status}`}
                    >
                      {message.status === "unread" ? "Belum dibaca" : "Sudah dibaca"}
                    </span>
                    <h2>{message.name}</h2>
                  </div>
                  <time dateTime={message.created_at}>
                    {formatDate(message.created_at)}
                  </time>
                </div>
                <a href={`mailto:${message.email}`} className="admin-message-card__email">
                  {message.email}
                </a>
                <button
                  type="button"
                  className="admin-button admin-button--secondary"
                  onClick={() => void handleOpenMessage(message.id)}
                  disabled={detailLoading}
                >
                  <FaEye aria-hidden="true" />
                  Buka pesan
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {meta && lastPage > 1 && (
        <nav className="admin-pagination" aria-label="Halaman daftar pesan">
          <button
            type="button"
            className="admin-button admin-button--secondary"
            disabled={currentPage <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Sebelumnya
          </button>
          <span>
            Halaman {currentPage} dari {lastPage}
          </span>
          <button
            type="button"
            className="admin-button admin-button--secondary"
            disabled={currentPage >= lastPage || loading}
            onClick={() => setPage((current) => Math.min(lastPage, current + 1))}
          >
            Berikutnya
          </button>
        </nav>
      )}

      {selectedId !== null && (
        <div className="admin-modal-backdrop">
          <section
            className="admin-modal admin-contact-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-message-title"
            aria-busy={detailLoading || deleting}
          >
            <div className="admin-modal__heading">
              <div>
                <p className="admin-eyebrow">Detail pesan</p>
                <h2 id="contact-message-title">
                  {selectedMessage?.name ?? "Pesan Kontak"}
                </h2>
              </div>
              <button
                type="button"
                className="admin-button admin-button--quiet"
                onClick={closeDetails}
                disabled={deleting}
                aria-label="Tutup detail pesan"
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>

            {detailLoading && (
              <p role="status" className="admin-form__note">Memuat detail pesan...</p>
            )}
            {detailError && (
              <p className="admin-alert admin-alert--error" role="alert">
                {getAdminErrorMessage(detailError)}
              </p>
            )}
            {selectedMessage && (
              <>
                <dl className="admin-message-details">
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${selectedMessage.email}`}>
                        {selectedMessage.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt>Diterima</dt>
                    <dd>{formatDate(selectedMessage.created_at)}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{selectedMessage.status === "read" ? "Sudah dibaca" : "Belum dibaca"}</dd>
                  </div>
                </dl>
                <div className="admin-message-body">
                  <h3>Isi pesan</h3>
                  <p>{selectedMessage.message}</p>
                </div>
                <div className="admin-form__actions">
                  <button
                    type="button"
                    className="admin-button admin-button--danger"
                    onClick={() => void handleDelete()}
                    disabled={deleting}
                  >
                    <FaTrash aria-hidden="true" />
                    {deleting ? "Menghapus..." : "Hapus pesan"}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
};

export default AdminContactMessagesPage;
