export function Toast({ message }: { message: string }) {
  return message ? (
    <div className="toast" role="alert">
      {message}
    </div>
  ) : null;
}
