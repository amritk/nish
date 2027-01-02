<script>
  // `$signal` is Svelte's own store syntax: no binding of Nish's is involved.
  const { signal, rendered } = $props();
</script>

<p>{rendered($signal)}</p>
