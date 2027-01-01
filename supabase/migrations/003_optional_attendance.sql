-- Ticket purchases no longer collect an attendance type.
-- Existing registrations retain their recorded attendance.
alter table public.registrations alter column attendance drop not null;
