import Messages from "@/custom_components/Messages";

type LoadStateProps = {
  loadError: string;
  retry: () => void;
};

// Shown while a page has no data yet: "Loading...", or the error with a button.
export default function LoadState({ loadError, retry }: LoadStateProps) {
  return loadError ? (
    <div>
      <Messages errorMsg={loadError} />
      <button type="button" className="btn-secondary" onClick={retry}>
        Try again
      </button>
    </div>
  ) : (
    <p role="status">Loading...</p>
  );
}
