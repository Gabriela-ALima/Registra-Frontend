interface ToastAssociadoProps {
  mensagem: string | null;
}

export function ToastAssociado({ mensagem }: ToastAssociadoProps) {
  if (!mensagem) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 bg-teal-dark text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
    >
      {mensagem}
    </div>
  );
}