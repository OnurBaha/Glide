using System;
using System.Collections.Generic;
using System.Text;

namespace Domain.Enums
{
    public enum RequestStatus
    {
        Inbox = 1,
        Triaged = 2,
        Converted = 3,
        Archived = 4,
        Rejected = 5
    }
}
