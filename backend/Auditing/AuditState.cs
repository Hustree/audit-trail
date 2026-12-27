namespace AuditTrailPoc.Api.Auditing;

/// <summary>
/// Per-request overrides for automatic audit generation. <see cref="Suppressed"/> is used by the
/// restore flow: re-activating a soft-deleted row is a normal
/// modify (and would otherwise be logged as an Update), but the restore endpoint logs its own
/// explicit <c>Restore</c> entry instead, so the re-activation save is suppressed to avoid a
/// redundant second row.
/// </summary>
public sealed class AuditState
{
    public bool Suppressed { get; set; }

    /// <summary>Set only by the demo seed, to write history under past actors and times.</summary>
    public string? Actor { get; set; }

    /// <inheritdoc cref="Actor"/>
    public DateTime? Timestamp { get; set; }
}
