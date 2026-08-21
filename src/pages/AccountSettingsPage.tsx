import { useMutation } from '@tanstack/react-query'
import { KeyRound, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Button, Card, Field, Input, Modal } from '@/components/ui'
import { getErrorMessage } from '@/lib/utils'

export function AccountSettingsPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const remove = useMutation({
    mutationFn: api.profile.remove,
    onSuccess: async () => { toast.success('Tài khoản đã được xóa'); await signOut(); navigate('/login', { replace: true }) },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return <div className="enter mx-auto max-w-3xl space-y-6"><section><p className="text-sm font-bold uppercase tracking-[.14em] text-primary">Tài khoản</p><h1 className="mt-1 text-3xl font-bold">Cài đặt tài khoản</h1><p className="mt-2 text-sm text-muted-foreground">Quản lý mật khẩu và các lựa chọn bảo mật của tài khoản.</p></section><Card className="p-5 sm:p-7"><div className="flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><KeyRound className="size-5" /></span><div><h2 className="font-bold">Mật khẩu</h2><p className="mt-1 max-w-lg text-sm leading-6 text-muted-foreground">Xác minh OTP gửi đến email trước khi đặt mật khẩu mới.</p><Button className="mt-4" variant="secondary" onClick={() => setPasswordOpen(true)}>Đổi mật khẩu</Button></div></div></Card><Card className="border-danger/35 p-5 sm:p-7"><div className="flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-danger/10 text-danger"><ShieldAlert className="size-5" /></span><div><h2 className="font-bold text-danger">Xóa tài khoản</h2><p className="mt-1 max-w-lg text-sm leading-6 text-muted-foreground">Hành động này sẽ xóa mềm tài khoản và đăng xuất bạn khỏi Aurora. Hãy chắc chắn trước khi tiếp tục.</p><Button className="mt-4" variant="danger" onClick={() => setDeleteOpen(true)}>Xóa tài khoản</Button></div></div></Card><ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} /><DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={() => remove.mutate()} deleting={remove.isPending} /></div>
}

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const request = useMutation({ mutationFn: api.profile.requestPasswordChange, onSuccess: () => toast.success('Đã gửi OTP về email'), onError: (error) => toast.error(getErrorMessage(error)) })
  const change = useMutation({ mutationFn: () => api.profile.changePassword({ otp, newPassword }), onSuccess: () => { toast.success('Đã đổi mật khẩu'); setOtp(''); setNewPassword(''); onClose() }, onError: (error) => toast.error(getErrorMessage(error)) })
  return <Modal open={open} onClose={() => !change.isPending && onClose()} title="Đổi mật khẩu" footer={<><Button variant="ghost" onClick={onClose} disabled={change.isPending}>Đóng</Button><Button onClick={() => change.mutate()} disabled={!otp || newPassword.length < 6} loading={change.isPending}>Lưu mật khẩu</Button></>}><div className="grid gap-4"><p className="text-sm text-muted-foreground">Gửi OTP trước, sau đó nhập mã và mật khẩu mới (ít nhất 6 ký tự).</p><Button variant="secondary" onClick={() => request.mutate()} loading={request.isPending}>Gửi OTP</Button><Field label="Mã OTP"><Input value={otp} onChange={(event) => setOtp(event.target.value)} inputMode="numeric" autoComplete="one-time-code" /></Field><Field label="Mật khẩu mới"><Input value={newPassword} onChange={(event) => setNewPassword(event.target.value)} type="password" autoComplete="new-password" /></Field></div></Modal>
}

function DeleteAccountDialog({ open, onClose, onConfirm, deleting }: { open: boolean; onClose: () => void; onConfirm: () => void; deleting: boolean }) {
  const [confirmation, setConfirmation] = useState('')
  const close = () => { if (!deleting) { setConfirmation(''); onClose() } }
  return <Modal open={open} onClose={close} title="Xóa tài khoản" footer={<><Button variant="ghost" onClick={close} disabled={deleting}>Hủy</Button><Button variant="danger" onClick={onConfirm} disabled={confirmation !== 'XÓA'} loading={deleting}>Xóa vĩnh viễn</Button></>}><div className="grid gap-4"><p className="rounded-lg bg-danger/10 p-3 text-sm leading-6 text-danger">Thao tác này không thể hoàn tác từ giao diện. Nhập <b>XÓA</b> để xác nhận.</p><Field label="Xác nhận xóa tài khoản"><Input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Nhập XÓA" autoComplete="off" /></Field></div></Modal>
}
