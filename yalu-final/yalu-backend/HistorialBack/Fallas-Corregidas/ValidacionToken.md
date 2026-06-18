# 401 Unauthorized — Firebase Token used too early

## Causa

Se produjo una desincronización de reloj entre el contenedor Docker y el sistema host. El campo `iat` (*Issued At*) del JWT llegaba con un timestamp mayor al reloj del servidor, provocando que Firebase Admin SDK rechazara el token durante la validación.

---

## Solución

En `usuarios/authentication.py`, agregar el parámetro `clock_skew_seconds` para permitir una pequeña tolerancia entre relojes.

### Antes ❌

```python
decoded = firebase_auth.verify_id_token(token)
```

### Después ✅

```python
decoded = firebase_auth.verify_id_token(
    token,
    clock_skew_seconds=10
)
```

---

## Diagnóstico clave

El error real estaba oculto por la excepción genérica. Para identificar la causa exacta fue necesario capturar el detalle de `InvalidIdTokenError`.

```python
except firebase_auth.InvalidIdTokenError as e:
    print(f'[Auth] token inválido DETALLE: {e}')
```

---

## Mensaje de error obtenido

```text
Token used too early, 1781364138 < 1781364141.
Check that your computer's clock is set correctly.
```

---

## Explicación

Firebase comparaba la fecha de emisión (`iat`) del JWT con la hora actual del servidor. Debido a una diferencia de pocos segundos entre ambos relojes, el token era considerado inválido porque aparentemente había sido emitido "en el futuro".

La configuración `clock_skew_seconds=10` permite una tolerancia de hasta 10 segundos, evitando rechazos ocasionados por pequeñas diferencias de sincronización entre sistemas.