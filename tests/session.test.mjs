import assert from 'node:assert/strict'
import test from 'node:test'

function storage() {
  const data = new Map()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value))
  }
}

Object.defineProperty(globalThis, 'localStorage', { value: storage() })

Object.defineProperty(globalThis, 'sessionStorage', { value: storage() })

test('login persists the profile for this session and the token in local storage', async () => {
  const { default: store } = await import('../src/store/index.js')
  const user = { id: 12, name: 'Test' }
  assert.equal(store.getters.getUser, null)
  store.commit('SET_TOKEN', 'test-token')
  store.commit('SET_USERINFO', user)
  assert.equal(store.state.token, 'test-token')
  assert.equal(localStorage.getItem('token'), 'test-token')
  assert.deepEqual(JSON.parse(sessionStorage.getItem('userInfo')), user)
  const { default: restored } = await import('../src/store/index.js?reload')
  assert.deepEqual(restored.getters.getUser, user)
})

test('logout clears the previous identity and credentials', async () => {
  const { default: store } = await import('../src/store/index.js?logout')
  store.commit('SET_TOKEN', 'another-token')
  store.commit('SET_USERINFO', { id: 7 })
  store.commit('REMOVE_INFO')
  assert.equal(store.state.token, '')
  assert.deepEqual(store.getters.getUser, {})
  assert.equal(localStorage.getItem('token'), '')
  assert.equal(JSON.parse(sessionStorage.getItem('userInfo')), '')
})
