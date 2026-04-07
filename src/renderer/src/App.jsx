import React, { useState, useEffect } from "react";

// --- SVG Icons ---
// --- SVG Icons ---
const CameraIcon = ({ className = "w-5 h-5" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z"
    />
  </svg>
);

const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="w-6 h-6 text-white"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
    />
  </svg>
);

const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="w-4 h-4 mr-1"
  >
    <path
      strokeLinecap="round"
      strokelinelinejoin="round"
      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
    />
  </svg>
);

const EmptyStateIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1}
    stroke="currentColor"
    className="w-16 h-16 text-slate-300 mb-4"
  >
    <path
      strokeLinecap="round"
      strokelinelinejoin="round"
      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
    />
  </svg>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [screenshots, setScreenshots] = useState([]);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    window.api.auth
      .getUser()
      .then((profile) => {
        setUser(profile);
        if (profile) loadScreenshots();
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const unsubscribeSuccess = window.api.auth.onAuthSuccess((profile) => {
      setUser(profile);
      setError("");
      setLoading(false);
      if (profile) loadScreenshots();
    });

    const unsubscribeError = window.api.auth.onAuthError((errMsg) => {
      setError(errMsg);
      setLoading(false);
    });

    return () => {
      unsubscribeSuccess();
      unsubscribeError();
    };
  }, []);

  const loadScreenshots = async () => {
    try {
      const data = await window.api.screenshot.loadAll();
      setScreenshots(data);
    } catch (err) {
      console.error("Failed to load screenshots:", err);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await window.api.auth.login();
    } catch (err) {
      setError("Failed to open browser for login.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await window.api.auth.logout();
    setUser(null);
    setScreenshots([]);
  };

  const handleTakeScreenshot = async () => {
    if (capturing) return;
    setCapturing(true);

    try {
      const source = await window.api.screenshot.getSource();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          mandatory: {
            chromeMediaSource: "desktop",
            chromeMediaSourceId: source.id,
          },
        },
      });

      const video = document.createElement("video");
      video.style.cssText = "position:absolute;top:-10000px;left:-10000px;";
      video.srcObject = stream;
      document.body.appendChild(video);

      await new Promise((resolve) => {
        video.onloadedmetadata = () => {
          video.play();
          resolve();
        };
      });

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const base64Data = canvas.toDataURL("image/png");
      stream.getTracks().forEach((track) => track.stop());
      video.remove();

      const newScreenshot = await window.api.screenshot.save(base64Data);
      setScreenshots((prev) => [newScreenshot, ...prev]);
    } catch (err) {
      console.error("Screenshot capture failed:", err);
      alert(
        "Failed to capture screenshot. Please ensure screen recording permissions are granted.",
      );
    } finally {
      setCapturing(false);
    }
  };

  const handleDelete = async (filename) => {
    try {
      await window.api.screenshot.delete(filename);
      setScreenshots((prev) => prev.filter((s) => s.filename !== filename));
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  const handleOpen = async (filename) => {
    try {
      await window.api.screenshot.open(filename);
    } catch (err) {
      console.error("Failed to open:", err);
    }
  };

  // --- LOADING SCREEN ---
  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <div className="text-slate-500 font-medium tracking-wide">
            Authenticating...
          </div>
        </div>
      </div>
    );
  }

  // --- LOGIN SCREEN ---
  if (!user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-slate-100 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

        <div className="relative z-10 flex flex-col items-center justify-center p-12 bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl max-w-md w-full mx-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 mb-6 rotate-3">
            <CameraIcon className="text-white size-9" />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
            NextHire
          </h1>
          <p className="text-slate-500 text-center mb-8">
            Desktop screen capture platform by Rishab Nagwani.
          </p>

          {error && (
            <div className="w-full px-4 py-3 bg-red-50 text-red-700 border border-red-100 rounded-xl text-sm mb-6 text-center shadow-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 focus:ring-4 focus:ring-slate-200 transition-all text-white font-semibold rounded-xl shadow-md flex items-center justify-center"
          >
            Sign in with WorkOS
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar Navigation */}
      <div className="w-72 bg-slate-900 text-white flex flex-col justify-between shrink-0 shadow-xl z-10">
        <div>
          <div className="p-8 flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
              {/* Cleanly centered without the margin! */}
              <CameraIcon className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">NextHire</h2>
          </div>

          <div className="px-6 mt-4">
            <div className="p-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl">
              <div className="flex items-center space-x-3">
                {/* Added shrink-0 so long emails don't squash the circle */}
                <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-tr from-indigo-400 to-blue-400 flex items-center justify-center shadow-inner">
                  <UserIcon />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-slate-100">
                    {user.first_name
                      ? `${user.first_name} ${user.last_name}`
                      : "NextHire User"}
                  </p>
                  <p
                    className="text-xs text-slate-400 truncate mt-0.5"
                    title={user.email}
                  >
                    {user.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <button
            onClick={handleLogout}
            className="w-full py-3 px-4 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-all flex items-center justify-center border border-transparent hover:border-slate-700"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/50">
        {/* Top Header */}
        <div className="px-10 py-8 border-b border-slate-200 bg-white/80 backdrop-blur-sm shrink-0 flex justify-between items-center z-0">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Dashboard
            </h1>
            <p className="text-slate-500 mt-1.5 font-medium">
              Manage and review your captured screenshots.
            </p>
          </div>
          <button
            onClick={handleTakeScreenshot}
            disabled={capturing}
            className={`px-6 py-3 font-semibold rounded-xl shadow-md transition-all flex items-center ${
              capturing
                ? "bg-indigo-400 text-white cursor-not-allowed shadow-none"
                : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5 text-white active:translate-y-0"
            }`}
          >
            {capturing ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Capturing Screen...
              </>
            ) : (
              <>
                <CameraIcon className="w-5 h-5 mr-2" />
                Capture Screen
              </>
            )}
          </button>
        </div>

        {/* Screenshots Grid Area */}
        <div className="p-10 flex-1 overflow-y-auto">
          {screenshots.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full max-h-[400px] border-2 border-dashed border-slate-300 rounded-3xl bg-slate-100/50">
              <EmptyStateIcon />
              <h3 className="text-lg font-semibold text-slate-700">
                No screenshots found
              </h3>
              <p className="text-slate-500 mt-2">
                Click the "Capture Screen" button above to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-8">
              {screenshots.map((shot) => (
                <div
                  key={shot.filename}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group hover:-translate-y-1"
                >
                  {/* Thumbnail Image */}
                  <div
                    className="h-48 bg-slate-100 border-b border-slate-100 overflow-hidden cursor-pointer relative"
                    onClick={() => handleOpen(shot.filename)}
                  >
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all z-10 flex items-center justify-center backdrop-blur-[0px] group-hover:backdrop-blur-[2px]">
                      <span className="opacity-0 group-hover:opacity-100 text-white font-semibold bg-slate-900/70 px-4 py-2 rounded-full shadow-lg transition-all transform translate-y-4 group-hover:translate-y-0">
                        View Original
                      </span>
                    </div>
                    <img
                      src={shot.thumbPath}
                      alt="Thumbnail"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* Card Metadata */}
                  <div className="p-5 flex flex-col flex-1 justify-between bg-white relative">
                    <div>
                      <p
                        className="text-sm font-bold text-slate-800 truncate"
                        title={shot.filename}
                      >
                        {shot.filename}
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5 font-medium">
                        {new Date(shot.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(shot.filename)}
                      className="mt-5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 py-2 px-3 -ml-3 rounded-lg font-semibold self-start transition-colors flex items-center"
                    >
                      <TrashIcon />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
