<script lang="ts">
  import { enhance } from '$app/forms';
  import { invalidate } from '$app/navigation';
  import type { ActionResult } from '@sveltejs/kit';

  export let data: { posts: { id: number; title: string; body: string }[]; error?: string };

  $: posts = data.posts;

  let editingId: number | null = null;
  let editTitle: string = '';
  let editBody: string = '';
  let result: ActionResult | null = null;

  function startEdit(post: { id: number; title: string; body: string }) {
    editingId = post.id;
    editTitle = post.title;
    editBody = post.body;
    result = null;
  }

  function cancelEdit() {
    editingId = null;
    editTitle = '';
    editBody = '';
    result = null;
  }

  const handleFormSubmit = async (obj: any) => {
    result = await obj.update();
    console.log('Resultado del form:', result);
    if (result && result.type === 'success') {
      await invalidate('load:posts');
      cancelEdit();
    }
  };

  const handleDelete = async (obj: any) => {
    result = await obj.update();
    console.log('Resultado de eliminación:', result);
    if (result && result.type === 'success') {
      await invalidate('load:posts');
    }
  };
</script>

<main>
  <h1>CRUD de Publicaciones con JSONPlaceholder</h1>

  {#if data.error}
    <p style="color: red;">{data.error}</p>
  {/if}

  <!-- Formulario para Crear -->
  <section>
    <h2>Crear Nueva Publicación</h2>
    <form method="POST" action="?/crear" use:enhance={handleFormSubmit}>
      <label>
        Título:
        <input type="text" name="title" required />
      </label>
      <label>
        Cuerpo:
        <textarea name="body" required></textarea>
      </label>
      <button type="submit">Crear</button>
      {#if result && result.type === 'failure' && result.data?.message}
        <p style="color: red;">{result.data.message}</p>
      {/if}
    </form>
  </section>

  <!-- Lista de Publicaciones -->
  <section>
    <h2>Lista de Publicaciones</h2>
    {#if posts.length === 0}
      <p>No hay publicaciones disponibles.</p>
    {:else}
      <ul>
        {#each posts as post (post.id)}
          <li>
            {#if editingId === post.id}
              <!-- Formulario de Edición Inline -->
              <form method="POST" action="?/actualizar" use:enhance={handleFormSubmit}>
                <input type="hidden" name="id" value={post.id} />
                <label>
                  Título:
                  <input type="text" name="title" value={editTitle} required />
                </label>
                <label>
                  Cuerpo:
                  <textarea name="body" required>{editBody}</textarea>
                </label>
                <button type="submit">Actualizar</button>
                <button type="button" on:click={cancelEdit}>Cancelar</button>
                {#if result && result.type === 'failure' && result.data?.message}
                  <p style="color: red;">{result.data.message}</p>
                {/if}
              </form>
            {:else}
              <!-- Vista de Lectura -->
              <h3>{post.title}</h3>
              <p>{post.body}</p>
              <button on:click={() => startEdit(post)}>Editar</button>
              <!-- Formulario para Eliminar -->
              <form method="POST" action="?/eliminar" use:enhance={handleDelete}>
                <input type="hidden" name="id" value={post.id} />
                <button type="submit">Eliminar</button>
                {#if result && result.type === 'failure' && result.data?.message}
                  <p style="color: red;">{result.data.message}</p>
                {/if}
              </form>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</main>

<style>
  /* Estilos básicos para legibilidad */
  main { max-width: 800px; margin: 0 auto; padding: 20px; }
  form { margin-bottom: 20px; }
  label { display: block; margin-bottom: 10px; }
  input, textarea { width: 100%; padding: 8px; margin-bottom: 10px; }
  button { padding: 8px 16px; margin-right: 10px; }
  ul { list-style: none; padding: 0; }
  li { border: 1px solid #ccc; padding: 10px; margin-bottom: 10px; }
</style>