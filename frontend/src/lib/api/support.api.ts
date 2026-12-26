import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type SupportTicketDto = {
  id: string;
  subject: string;
  message: string;
  status: string;
  priority?: string;
  createdAt?: string;
};

export const supportApi = {
  listTickets: (): Promise<SupportTicketDto[]> => throwFeatureNotSupported("support.listTickets"),
  createTicket: (_input: { subject: string; message: string; priority?: string }) =>
    throwFeatureNotSupported("support.createTicket") as Promise<SupportTicketDto>,
  replyToTicket: (_ticketId: string, _message: string) =>
    throwFeatureNotSupported("support.reply"),
  closeTicket: (_ticketId: string) => throwFeatureNotSupported("support.close"),
};
