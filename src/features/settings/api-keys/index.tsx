import { useState } from 'react'
import { Copy, KeyRound, Plus, ShieldAlert, Trash2 } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from '@/components/ui/toast'
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from '@/components/ui/tree'
import { Can } from '@/components/can'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/empty-state'
import { ContentSection } from '../components/content-section'

type ApiKeyRecord = {
  id: string
  name: string
  maskedToken: string
  scopes: string[]
  expires: string
  lastUsed: string
}

const INITIAL_KEYS: ApiKeyRecord[] = [
  {
    id: 'key-prod-gateway',
    name: 'Production Gateway',
    maskedToken: 'sk_live_••••9f2a',
    scopes: ['tasks:read', 'tasks:write', 'users:read'],
    expires: 'Jan 01, 2027',
    lastUsed: '4m ago',
  },
  {
    id: 'key-ci-runner',
    name: 'GitHub Actions Runner',
    maskedToken: 'sk_live_••••4c81',
    scopes: ['tasks:read', 'webhooks:manage'],
    expires: 'No expiration',
    lastUsed: '2h ago',
  },
]

const EXPIRATION_OPTIONS = [
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
  { value: 'never', label: 'No expiration' },
]

const LEAF_SCOPES = new Set([
  'tasks:read',
  'tasks:write',
  'users:read',
  'users:write',
  'webhooks:manage',
])

const DEFAULT_DRAFT = {
  keyName: '',
  expiration: '90d',
  selectedScopes: ['tasks:read'],
}

async function copySecret(token: string) {
  try {
    await navigator.clipboard.writeText(token)
    toast.success('Copied API key to clipboard')
  } catch {
    toast.error(
      'Could not copy automatically. Select the key and copy it manually.'
    )
  }
}

export function SettingsApiKeys() {
  const { user, accessToken, invalidated } = useAuthStore((s) => s.auth)
  const anonymousDemo =
    !invalidated &&
    !accessToken &&
    !user &&
    import.meta.env.VITE_AUTH_REQUIRED !== 'true'

  // Drop open dialogs and any revealed secret when the account loses access.
  return (
    <Can
      roles={anonymousDemo ? undefined : ['admin', 'superadmin']}
      fallback={<ApiKeys canManage={false} />}
    >
      <ApiKeys key={user?.accountNo ?? 'demo'} canManage />
    </Can>
  )
}

function ApiKeys({ canManage }: { canManage: boolean }) {
  const [keys, setKeys] = useState<ApiKeyRecord[]>(INITIAL_KEYS)
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState(DEFAULT_DRAFT)
  const { keyName, expiration, selectedScopes } = draft
  const [revealedSecret, setRevealedSecret] = useState<{
    id: string
    name: string
    token: string
  } | null>(null)
  const [revokeTarget, setRevokeTarget] = useState<ApiKeyRecord | null>(null)
  const [revokeOpen, setRevokeOpen] = useState(false)

  const leafCheckedScopes = selectedScopes.filter((s) => LEAF_SCOPES.has(s))

  const handleCreateKey = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = keyName.trim()
    if (!canManage || !trimmedName || leafCheckedScopes.length === 0) return

    const suffix = String(1000 + keys.length * 137).slice(-4)
    const fullSecret = `sk_live_ui_sdk_${suffix}e8b4d2a1`
    const expLabel =
      EXPIRATION_OPTIONS.find((opt) => opt.value === expiration)?.label ??
      '90 days'

    const record: ApiKeyRecord = {
      id: `key-${Date.now()}`,
      name: trimmedName,
      maskedToken: `sk_live_••••${fullSecret.slice(-4)}`,
      scopes: leafCheckedScopes,
      expires: expLabel,
      lastUsed: 'Never',
    }

    setKeys((prev) => [record, ...prev])
    setRevealedSecret({ id: record.id, name: trimmedName, token: fullSecret })
    setCreateOpen(false)
    toast.success(`Created API key "${trimmedName}"`)
  }

  return (
    <ContentSection
      title='API Keys'
      desc='Create scoped secret tokens for programmatic access and webhook automation.'
      maxWidthClassName='lg:max-w-3xl'
    >
      <div className='grid grid-cols-1 gap-cards'>
        {revealedSecret && (
          <Alert
            data-agent-hidden
            className='border-warning/40 bg-warning-soft/50'
          >
            <ShieldAlert className='size-4 text-warning-strong' />
            <AlertTitle className='text-warning-strong'>
              Save secret for &ldquo;{revealedSecret.name}&rdquo; now
            </AlertTitle>
            <AlertDescription className='mt-2 space-y-3'>
              <p className='text-xs text-foreground'>
                This token is shown only once and is hidden from automated
                agents. Store it in your secret manager before dismissing.
              </p>
              <div className='flex flex-wrap items-center gap-2'>
                <code className='rounded-lg border bg-card px-2.5 py-1.5 font-mono text-xs wrap-anywhere text-foreground select-all'>
                  {revealedSecret.token}
                </code>
                <Button
                  type='button'
                  variant='secondary'
                  size='sm'
                  onClick={() => copySecret(revealedSecret.token)}
                >
                  <Copy className='size-3.5' aria-hidden='true' />
                  Copy secret
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => setRevealedSecret(null)}
                >
                  Dismiss
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <CardTitle>Active Keys</CardTitle>
              <CardDescription>
                Tokens authenticate via Bearer header against{' '}
                <code className='font-mono text-xs'>/api/*</code> endpoints.
              </CardDescription>
            </div>
            {canManage ? (
              <Button
                type='button'
                size='sm'
                onClick={() => {
                  setDraft(DEFAULT_DRAFT)
                  setCreateOpen(true)
                }}
              >
                <Plus className='size-4' aria-hidden='true' />
                Create API key
              </Button>
            ) : (
              <Badge variant='outline'>Admin role required</Badge>
            )}
          </CardHeader>
          <CardContent>
            {keys.length === 0 ? (
              <EmptyState
                icon={<KeyRound />}
                title='No active API keys'
                description='Generate a scoped key to integrate CLI scripts or CI workflows.'
              />
            ) : (
              <div className='overflow-hidden rounded-xl border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Token</TableHead>
                      <TableHead>Scopes</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Last Used</TableHead>
                      <TableHead className='text-end'>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {keys.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className='font-medium'>
                          {item.name}
                        </TableCell>
                        <TableCell>
                          <code className='font-mono text-xs text-muted-foreground'>
                            {item.maskedToken}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className='flex flex-wrap gap-1'>
                            {item.scopes.map((scope) => (
                              <Badge
                                key={scope}
                                variant='secondary'
                                className='px-1.5 py-0 font-mono text-[11px]'
                              >
                                {scope}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className='text-xs text-muted-foreground tabular-nums'>
                          {item.expires}
                        </TableCell>
                        <TableCell className='text-xs text-muted-foreground tabular-nums'>
                          {item.lastUsed}
                        </TableCell>
                        <TableCell className='text-end'>
                          {canManage && (
                            <Button
                              type='button'
                              variant='ghost'
                              size='icon'
                              className='size-8 text-destructive hover:text-destructive'
                              aria-label={`Revoke ${item.name}`}
                              onClick={() => {
                                setRevokeTarget(item)
                                setRevokeOpen(true)
                              }}
                            >
                              <Trash2 className='size-4' aria-hidden='true' />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader className='text-start'>
              <DialogTitle>Create Scoped API Key</DialogTitle>
              <DialogDescription>
                Assign least-privilege permission scopes for this integration.
              </DialogDescription>
            </DialogHeader>

            <form
              id='create-api-key-form'
              onSubmit={handleCreateKey}
              className='space-y-4 py-1'
            >
              <div className='space-y-1.5'>
                <Label htmlFor='api-key-name'>Key label</Label>
                <Input
                  id='api-key-name'
                  placeholder='e.g. Staging Webhook Worker'
                  value={keyName}
                  onChange={(e) =>
                    setDraft({ ...draft, keyName: e.target.value })
                  }
                />
              </div>

              <div className='space-y-1.5'>
                <Label htmlFor='api-key-expiration'>Expiration</Label>
                <Select
                  items={EXPIRATION_OPTIONS}
                  value={expiration}
                  onValueChange={(val) => {
                    if (val) setDraft({ ...draft, expiration: val })
                  }}
                >
                  <SelectTrigger
                    id='api-key-expiration'
                    aria-label='Key expiration'
                    className='w-full'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPIRATION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-1.5'>
                <span className='text-sm leading-none font-medium'>
                  Permission scopes ({leafCheckedScopes.length} selected)
                </span>
                <div className='rounded-xl border bg-muted/25 p-2'>
                  <Tree
                    aria-label='API key permission scopes'
                    checkable
                    defaultExpanded={['tasks', 'users']}
                    checked={selectedScopes}
                    onCheckedChange={(next) =>
                      setDraft({ ...draft, selectedScopes: next })
                    }
                  >
                    <TreeItem value='tasks'>
                      <TreeItemLabel>
                        <TreeItemIndicator />
                        <TreeItemCheckbox />
                        <span>Tasks</span>
                      </TreeItemLabel>
                      <TreeGroup>
                        <TreeItem value='tasks:read'>
                          <TreeItemLabel>
                            <TreeItemCheckbox />
                            <span>Read tasks (tasks:read)</span>
                          </TreeItemLabel>
                        </TreeItem>
                        <TreeItem value='tasks:write'>
                          <TreeItemLabel>
                            <TreeItemCheckbox />
                            <span>Mutate tasks (tasks:write)</span>
                          </TreeItemLabel>
                        </TreeItem>
                      </TreeGroup>
                    </TreeItem>

                    <TreeItem value='users'>
                      <TreeItemLabel>
                        <TreeItemIndicator />
                        <TreeItemCheckbox />
                        <span>Users</span>
                      </TreeItemLabel>
                      <TreeGroup>
                        <TreeItem value='users:read'>
                          <TreeItemLabel>
                            <TreeItemCheckbox />
                            <span>Read users (users:read)</span>
                          </TreeItemLabel>
                        </TreeItem>
                        <TreeItem value='users:write'>
                          <TreeItemLabel>
                            <TreeItemCheckbox />
                            <span>Manage users (users:write)</span>
                          </TreeItemLabel>
                        </TreeItem>
                      </TreeGroup>
                    </TreeItem>

                    <TreeItem value='webhooks:manage'>
                      <TreeItemLabel>
                        <TreeItemCheckbox />
                        <span>Manage webhooks (webhooks:manage)</span>
                      </TreeItemLabel>
                    </TreeItem>
                  </Tree>
                </div>
              </div>
            </form>

            <DialogFooter className='gap-2'>
              <DialogClose render={<Button variant='secondary' />}>
                Cancel
              </DialogClose>
              <Button
                form='create-api-key-form'
                type='submit'
                disabled={!keyName.trim() || leafCheckedScopes.length === 0}
              >
                Generate secret key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {revokeTarget && (
          <ConfirmDialog
            destructive
            agentConfirm={`Revokes API key ${revokeTarget.name} immediately`}
            open={revokeOpen}
            onOpenChange={setRevokeOpen}
            onOpenChangeComplete={(nextOpen) => {
              if (!nextOpen && !revokeOpen) setRevokeTarget(null)
            }}
            handleConfirm={() => {
              setKeys((prev) => prev.filter((k) => k.id !== revokeTarget.id))
              if (revealedSecret?.id === revokeTarget.id)
                setRevealedSecret(null)
              toast.success(`Revoked API key "${revokeTarget.name}"`)
              setRevokeOpen(false)
            }}
            className='max-w-md'
            title={`Revoke "${revokeTarget.name}"?`}
            desc={
              <>
                Any service authenticating with{' '}
                <code className='font-mono text-xs'>
                  {revokeTarget.maskedToken}
                </code>{' '}
                will immediately start receiving{' '}
                <code className='font-mono text-xs'>401 Unauthorized</code>.
              </>
            }
            confirmText='Revoke key'
          />
        )}
      </div>
    </ContentSection>
  )
}
