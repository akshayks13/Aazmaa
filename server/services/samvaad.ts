const idPattern = /^[\w-]{1,128}$/
export function agentSettings(env = process.env) {
  const {
    SARVAM_ORG_ID: org_id = '',
    SARVAM_WORKSPACE_ID: workspace_id = '',
    SARVAM_AGENT_ID: app_id = '',
  } = env
  if (
    !env.SARVAM_API_KEY?.trim() ||
    !env.SARVAM_AGENT_API_KEY?.trim() ||
    ![org_id, workspace_id, app_id].every((v) => idPattern.test(v))
  )
    return null
  return { org_id, workspace_id, app_id }
}

// Sign sessions only for this server's committed agent. The SDK uses GET for
// this handshake. The browser never provides upstream URLs or API credentials.
export async function signAgent(path: string) {
  const ids = agentSettings()
  if (!ids) throw Error('Voice unavailable.')
  const resource =
    'orgs/' + ids.org_id + '/workspaces/' + ids.workspace_id + '/apps/' + ids.app_id + '/url'
  if (path !== '/api/samvaad/' + resource) throw Error('Invalid request')
  const reply = await fetch(
    'https://apps.sarvam.ai/api/app-runtime/' + resource + '?interaction_type=call',
    {
      headers: { 'X-API-Key': process.env.SARVAM_AGENT_API_KEY!.trim() },
      redirect: 'error',
      signal: AbortSignal.timeout(9000),
    },
  )
  if (!reply.ok) throw Error('Voice unavailable.')
  const { url, reference_id } = await reply.json()
  if (typeof url !== 'string' || !url.startsWith('wss://') || !reference_id)
    throw Error('Voice unavailable.')
  return { url, reference_id }
}
