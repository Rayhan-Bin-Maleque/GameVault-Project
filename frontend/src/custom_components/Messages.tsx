type MessagesProps = {
  successMsg?: string;
  errorMsg?: string;
};

export default function Messages({ successMsg, errorMsg }: MessagesProps) {
  return (
    <>
      <p role="status" className={successMsg ? "my-4 text-success" : ""}>
        {successMsg}
      </p>
      <p role="alert" className={errorMsg ? "my-4 text-danger" : ""}>
        {errorMsg}
      </p>
    </>
  );
}
